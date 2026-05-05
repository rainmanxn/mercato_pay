# Day 5 · Task 5

## Цель

Реализовать `PATCH /api/v1/seller/products/:id` так, чтобы он обновлял только явно переданные поля, поддерживал idempotent semantics и не трогал `updatedAt`, если изменений фактически нет.

После этой задачи update flow должен уметь:

- принимать partial DTO;
- проверять ownership до изменения;
- строить Prisma update data только из `defined` полей;
- не делать “пустой апдейт”;
- не генерировать лишние mutation side-effects, если PATCH прислали второй раз с тем же body.

## Почему PATCH сложнее, чем кажется

На словах PATCH звучит просто: “обновить то, что прислали”.

На практике здесь много ловушек:

- `undefined` и `null` означают разное;
- пустой body не должен считаться успешным обновлением;
- повторный PATCH с теми же значениями не должен шуметь в логах и сбрасывать кеши без причины;
- write whitelist должен остаться строгим.

## Нужные типы

Добавь в `products.types.ts`:

```ts
// Поля, которые seller может менять через PATCH (все optional)
export type UpdateSellerProductInput = {
  categoryId?: string;
  slug?: string;
  name?: string;
  description?: string | null;
  priceCents?: number;
  currency?: string;
};

// Текущее состояние продукта, нужное для сравнения при no-op check
export type CurrentOwnedProduct = {
  id: string;
  sellerId: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  stock: number;
  deletedAt: Date | null;
  updatedAt: Date;
  categoryId: string;
};
```

---

## Что именно нужно сделать

### 1. Подготовь partial update builder

Нужно собрать Prisma `data` только из полей, которые реально пришли.

Направление:

```ts
function buildUpdateProductData(
  input: UpdateSellerProductInput,
): Prisma.ProductUpdateInput {
  return {
    ...(input.categoryId !== undefined
      ? { category: { connect: { id: input.categoryId } } }
      : {}),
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
    ...(input.stock !== undefined ? { stock: input.stock } : {}),
  };
}
```

Почему именно `!== undefined`:

- PATCH различает “поле не прислали” и “поле прислали как null”;
- для `description` это особенно важно, потому что `null` может означать “очистить описание”.

### 2. Реализуй no-op detection

Production Upgrade V2 требует idempotent PATCH semantics:

- один и тот же PATCH body, отправленный дважды подряд;
- не должен зря менять `updatedAt`.

Простой путь:

1. получи текущий product со всеми нужными полями для сравнения;
2. сравни присланные поля с текущими;
3. если effective changes нет, просто верни текущий product без `update()` запроса.

> **Важно:** `checkOwnership()` из Task 4 возвращает минимальный `OwnedProductRecord` (только `id, sellerId, deletedAt, updatedAt`) — этого недостаточно для сравнения. Для update нужен отдельный fetch с полным набором полей. Можно вынести в отдельный приватный метод:
>
> ```ts
> private async fetchCurrentProduct(productId: string, sellerId: string): Promise<CurrentOwnedProduct> {
>   const product = await this.db.product.findFirst({
>     where: { id: productId, sellerId, deletedAt: null },
>     select: {
>       id: true, sellerId: true, slug: true, name: true,
>       description: true, priceCents: true, currency: true,
>       stock: true, deletedAt: true, updatedAt: true,
>       categoryId: true,
>     },
>   });
>   if (!product) throw new NotFoundError('Product not found');
>   return product;
> }
> ```
>
> Или добавить поля в существующий `checkOwnership` select — на твое усмотрение. Главное — не делать два отдельных `findFirst` для ownership и для данных.

Это можно оформить отдельным helper:

```ts
function hasEffectiveProductChanges(
  current: CurrentOwnedProduct,
  input: UpdateSellerProductInput,
): boolean {
  if (input.slug !== undefined && input.slug !== current.slug) return true;
  if (input.name !== undefined && input.name !== current.name) return true;
  if (input.description !== undefined && input.description !== current.description) return true;
  if (input.priceCents !== undefined && input.priceCents !== current.priceCents) return true;
  if (input.currency !== undefined && input.currency.toUpperCase() !== current.currency) return true;
  if (input.categoryId !== undefined && input.categoryId !== current.categoryId) return true;
  return false;
}
```

Логика проста: пробегаем по каждому полю — если оно пришло в запросе И отличается от текущего значения, значит изменения есть.

Почему это важно:

- меньше ложных cache invalidations;
- audit trail чище;
- retry клиента не производит лишних side-effects;
- это хороший senior-level аргумент на интервью.

### 3. Не смешивай общий PATCH и stock PATCH

Даже если в DTO разрешен `stock`, curriculum отдельно требует:

```txt
PATCH /api/v1/seller/products/:id/stock
```

Поэтому в общем update endpoint лучше решить одно из двух:

1. временно оставить `stock` и здесь, но потом сузить contract;
2. сразу убрать `stock` из общего PATCH и обновлять его только через специализированный endpoint.

Для Day 5 лучше второй вариант.

Почему:

- inventory change почти всегда deserves отдельный audit path;
- business intent у stock update отдельный;
- меньше риск случайно объединить “изменение карточки товара” и “складскую операцию”.

Если выберешь второй вариант, явно поправь DTO и task notes.

### 4. Обнови controller и router

Нужны route и handler примерно такого вида:

```ts
PATCH /api/v1/seller/products/:id
```

Controller должен:

- взять seller context из auth stub;
- взять `params` и `body` только из `res.locals.validated`;
- вызвать `productsService.updateSellerProduct(...)`;
- вернуть согласованный envelope с `requestId`.

### 5. Подумай о slug conflicts

PATCH может менять `slug`.

Значит нужно заранее решить, как surface-ить уникальный конфликт:

- Prisma unique violation не должна уходить как raw 500;
- лучше маппить ее в controlled `409 Conflict`.

Это не обязательно закрывать fully в этом task, но уже здесь нужно помнить про это в error contract.

## Что не надо делать

- не формируй Prisma update data через spread всего DTO без фильтра;
- не считай пустой PATCH успешным meaningful update;
- не позволяй повторному PATCH зря bump-ать `updatedAt`;
- не бери ownership из controller без service-level повторной проверки.

## Как проверить

- PATCH меняет только переданные поля;
- неприсланные поля остаются без изменений;
- повторный PATCH тем же payload не создает новую мутацию;
- owner mismatch и missing product дают одинаковый `404`;
- response envelope остается согласованным с остальным API.

## Короткий чеклист

- [ ] реализован partial update builder
- [ ] пустой PATCH body не проходит
- [ ] no-op PATCH возвращает текущую сущность без лишнего update
- [ ] `updatedAt` не меняется от повторного одинакового PATCH
- [ ] controller/router используют только validated input + auth context

---

## Подсказка: полная реализация

### 1. Новые типы в `products.types.ts`

Добавь в конец файла:

```ts
export type UpdateSellerProductInput = {
  categoryId?: string;
  slug?: string;
  name?: string;
  description?: string | null;
  priceCents?: number;
  currency?: string;
};

export type CurrentOwnedProduct = {
  id: string;
  sellerId: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  stock: number;
  deletedAt: Date | null;
  updatedAt: Date;
  categoryId: string;
};
```

### 2. Добавить helpers в `products.write.ts`

```ts
import type { CurrentOwnedProduct, UpdateSellerProductInput } from './products.types';

export function buildUpdateProductData(
  input: UpdateSellerProductInput,
): Prisma.ProductUpdateInput {
  return {
    ...(input.categoryId !== undefined
      ? { category: { connect: { id: input.categoryId } } }
      : {}),
    ...(input.slug !== undefined ? { slug: input.slug } : {}),
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.priceCents !== undefined ? { priceCents: input.priceCents } : {}),
    ...(input.currency !== undefined ? { currency: input.currency.toUpperCase() } : {}),
  };
}

export function hasEffectiveProductChanges(
  current: CurrentOwnedProduct,
  input: UpdateSellerProductInput,
): boolean {
  if (input.slug !== undefined && input.slug !== current.slug) return true;
  if (input.name !== undefined && input.name !== current.name) return true;
  if (input.description !== undefined && input.description !== current.description) return true;
  if (input.priceCents !== undefined && input.priceCents !== current.priceCents) return true;
  if (input.currency !== undefined && input.currency.toUpperCase() !== current.currency) return true;
  if (input.categoryId !== undefined && input.categoryId !== current.categoryId) return true;
  return false;
}
```

### 3. Новые методы в `ProductsService`

Добавь импорты в `products.service.ts`:

```ts
import { buildCreateProductData, buildUpdateProductData, hasEffectiveProductChanges } from './products.write';
import type { CurrentOwnedProduct, UpdateSellerProductInput } from './products.types';
```

Добавь в класс `ProductsService`:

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
      slug: true,
      name: true,
      description: true,
      priceCents: true,
      currency: true,
      stock: true,
      deletedAt: true,
      updatedAt: true,
      categoryId: true,
    },
  });
  if (!product) throw new NotFoundError('Product not found');
  return product;
}

async updateSellerProduct(
  productId: string,
  sellerId: string,
  input: UpdateSellerProductInput,
): Promise<PublicProductRecord> {
  const current = await this.fetchCurrentProduct(productId, sellerId);

  if (!hasEffectiveProductChanges(current, input)) {
    // No-op: данные не изменились, не трогаем updatedAt
    const existing = await this.db.product.findFirst({
      where: { id: productId },
      select: productPublicSelect,
    });
    return mapProductToPublicRecord(existing!);
  }

  const data = buildUpdateProductData(input);

  try {
    const updated = await this.db.product.update({
      where: { id: productId },
      data,
      select: productPublicSelect,
    });
    return mapProductToPublicRecord(updated);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new ConflictError('A product with this slug already exists');
    }
    throw err;
  }
}
```

### 4. PATCH handler в `seller.products.router.ts`

Добавь импорты:

```ts
import { updateSellerProductBodySchema } from './products.write.schemas';
import type { UpdateSellerProductInput } from './products.types';
```

Добавь route после POST:

```ts
router.patch(
  '/:id',
  validate({ params: sellerProductParamsSchema, body: updateSellerProductBodySchema }),
  async (req, res, next) => {
    try {
      const { sellerId } = res.locals.sellerContext;
      const { id } = res.locals.validated.params as { id: string };
      const input = res.locals.validated.body as UpdateSellerProductInput;
      const product = await deps.productsService.updateSellerProduct(id, sellerId, input);
      res.json({
        apiVersion: 'v1',
        data: product,
        error: null,
        requestId: res.locals.requestId,
      });
    } catch (err) {
      next(err);
    }
  },
);
```
