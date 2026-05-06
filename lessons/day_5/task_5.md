# Day 5 · Task 5

## Цель

Реализовать `PATCH /api/v1/seller/products/:id` так, чтобы он обновлял только явно переданные поля, не трогал `stock`, поддерживал no-op поведение и не создавал лишние side-effects.

После этой задачи update flow должен уметь:

- принимать partial input;
- проверять ownership до изменения;
- строить Prisma update payload только из реально переданных полей;
- отклонять пустой body;
- возвращать текущую сущность без `update()`, если фактических изменений нет.

## Что уже должно быть готово до этого шага

Перед Task 5 у тебя уже должны быть:

- `updateSellerProductBodySchema` из Task 2;
- `ProductsService` и `createSellerProduct(...)` из Task 4;
- `deletedAt` и soft-delete filtering из Task 3;
- `seller.products.router.ts` с auth stub из Task 1.

## Главная мысль этого задания

PATCH — это не «почти PUT». PATCH означает:

- поле пришло -> можно менять;
- поле не пришло -> не трогаем;
- `null` и `undefined` — разные вещи.

Для текущего проекта общий PATCH **не должен** менять `stock`. Stock будет жить только в `PATCH /:id/stock` на следующем шаге.

## Какие поля меняет общий PATCH

В этом уроке общий PATCH работает только с такими полями:

- `categoryId`
- `slug`
- `name`
- `description`
- `priceCents`
- `currency`

`stock` сюда не входит.

## Шаг 1. Вынеси builder для update payload

В `products.write.ts` добавь функцию:

```ts
export function buildUpdateProductData(
  input: UpdateSellerProductInput,
): Prisma.ProductUpdateInput {
  const scalarPatch = {
    ...(input.slug !== undefined ? { slug: input.slug } : {}),
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.priceCents !== undefined
      ? { priceCents: input.priceCents }
      : {}),
    ...(input.currency !== undefined
      ? { currency: input.currency.toUpperCase() }
      : {}),
  } satisfies Partial<
    Pick<
      Prisma.ProductUncheckedUpdateInput,
      'slug' | 'name' | 'description' | 'priceCents' | 'currency'
    >
  >;

  return {
    ...scalarPatch,
    ...(input.categoryId !== undefined
      ? { category: { connect: { id: input.categoryId } } }
      : {}),
  };
}
```

### Почему мы используем `!== undefined`

Это ключевая идея PATCH.

Пример:

- `description: null` -> очистить описание;
- `description` не передано вовсе -> оставить старое описание как есть.

Если перепутать эти случаи, PATCH начнет вести себя непредсказуемо.

## Шаг 2. Добавь тип текущего состояния продукта для сравнения

Чтобы понять, является ли PATCH фактическим изменением, нам нужен снимок текущих данных.

Удобный тип:

```ts
export type CurrentOwnedProduct = {
  id: string;
  sellerId: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  stock: number;
  deletedAt: Date | null;
  updatedAt: Date;
};
```

`stock` здесь может остаться в типе, потому что это **снимок строки**, а не DTO общего PATCH.

## Шаг 3. Добавь метод `fetchCurrentProduct(...)`

`checkOwnership()` из Task 4 возвращает минимальную запись. Для no-op comparison этого мало.

Поэтому лучше сделать отдельный приватный метод:

```ts
private async fetchCurrentProduct(
  productId: string,
  sellerId: string,
): Promise<CurrentOwnedProduct> {
  const product = await this.db.product.findFirst({
    where: { id: productId, sellerId, deletedAt: null },
    select: {
      id: true,
      sellerId: true,
      categoryId: true,
      slug: true,
      name: true,
      description: true,
      priceCents: true,
      currency: true,
      stock: true,
      deletedAt: true,
      updatedAt: true,
    },
  });

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  return product;
}
```

Почему отдельный метод удобен:

- ownership и чтение current state остаются внутри service;
- controller не думает о том, какие поля нужны для сравнения;
- код проще читать.

## Шаг 4. Добавь helper `hasEffectiveProductChanges(...)`

Отдельная функция делает намерение очень явным:

```ts
export function hasEffectiveProductChanges(
  current: CurrentOwnedProduct,
  input: UpdateSellerProductInput,
): boolean {
  if (input.categoryId !== undefined && input.categoryId !== current.categoryId) return true;
  if (input.slug !== undefined && input.slug !== current.slug) return true;
  if (input.name !== undefined && input.name !== current.name) return true;
  if (input.description !== undefined && input.description !== current.description) return true;
  if (input.priceCents !== undefined && input.priceCents !== current.priceCents) return true;
  if (
    input.currency !== undefined &&
    input.currency.toUpperCase() !== current.currency
  ) {
    return true;
  }
  return false;
}
```

Если функция вернула `false`, значит PATCH ничего реально не меняет.

## Шаг 5. Реализуй `updateSellerProduct(...)`

Ориентир:

```ts
async updateSellerProduct(
  productId: string,
  sellerId: string,
  input: UpdateSellerProductInput,
): Promise<PublicProductRecord> {
  const current = await this.fetchCurrentProduct(productId, sellerId);

  if (!hasEffectiveProductChanges(current, input)) {
    const existing = await this.db.product.findFirst({
      where: { id: productId, sellerId, deletedAt: null },
      select: productPublicSelect,
    });

    if (!existing) {
      throw new NotFoundError('Product not found');
    }

    return mapProductToPublicRecord(existing);
  }

  const data = buildUpdateProductData(input);

  try {
    const updated = await this.db.product.update({
      where: { id: productId },
      data,
      select: productPublicSelect,
    });

    return mapProductToPublicRecord(updated);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictError('A product with this slug already exists');
    }

    throw error;
  }
}
```

### Почему no-op ветка делает отдельный read

Потому что `CurrentOwnedProduct` содержит только поля для сравнения, а public API должен вернуть полную публичную форму с `category` и `seller` вложенными объектами.

Это нормальный компромисс: лишний read происходит только на no-op пути.

## Шаг 6. Подключи `PATCH /api/v1/seller/products/:id`

В router:

```ts
router.patch(
  '/:id',
  validate({
    params: sellerProductParamsSchema,
    body: updateSellerProductBodySchema,
  }),
  async (req, res, next) => {
    try {
      const { sellerId } = res.locals.sellerContext;
      const { id } = res.locals.validated.params as SellerProductParams;
      const input =
        res.locals.validated.body as UpdateSellerProductInput;

      const product = await deps.productsService.updateSellerProduct(
        id,
        sellerId,
        input,
      );

      res.json({
        apiVersion: 'v1',
        data: product,
        error: null,
        requestId: res.locals.requestId,
      });
    } catch (error) {
      next(error);
    }
  },
);
```

## Что означает idempotent PATCH в этом уроке

Здесь это означает очень конкретную вещь:

- если ты дважды подряд отправил один и тот же PATCH body;
- второй запрос не должен создавать новую реальную mutation.

Это полезно потому, что:

- уменьшается шум в логах;
- не дергаются лишние cache invalidations;
- retry клиента становится безопаснее.

## Подводные камни

### Ошибка 1. Снова положить `stock` в общий PATCH builder

Так ты разрушишь разграничение между обычным редактированием карточки и inventory update.

### Ошибка 2. Делать update даже когда данные не изменились

Это формально «работает», но создает лишние side-effects и нарушает смысл no-op PATCH.

### Ошибка 3. Сравнивать `currency` без нормализации

Если current value уже `USD`, а клиент прислал `usd`, нужно сравнивать после нормализации (`toUpperCase()`), иначе будет ложное изменение.

## Как проверить

После этого шага:

- PATCH меняет только реально переданные поля;
- `stock` через этот endpoint не меняется;
- пустой body отклоняется валидацией;
- owner mismatch и missing product дают одинаковый `404`;
- повторный PATCH теми же значениями не вызывает реального update.

## Короткий чеклист

- [ ] `buildUpdateProductData(...)` не содержит `stock`
- [ ] есть `fetchCurrentProduct(...)`
- [ ] есть `hasEffectiveProductChanges(...)`
- [ ] no-op PATCH возвращает текущую сущность без `update()`
- [ ] `PATCH /api/v1/seller/products/:id` подключен и использует validated input
- [ ] конфликт по `slug` маппится в `409`
