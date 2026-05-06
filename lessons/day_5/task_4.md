# Day 5 · Task 4

## Цель

Реализовать базовый seller write service: создание товара и ownership-проверку, которая не раскрывает существование чужих ресурсов.

После этой задачи в `ProductsService` должно появиться:

- `checkOwnership(productId, sellerId)` helper;
- `createSellerProduct(sellerId, input)`;
- отдельный builder для create payload;
- controlled поведение на чужой или отсутствующий продукт.

## Почему ownership check — центральная идея Day 5

На read-side Day 4 у нас был публичный каталог. Там вопрос собственности почти не вставал.

На write-side всё наоборот: любой mutation endpoint должен понимать не только **что** хотят изменить, но и **имеет ли caller право это делать**.

Самое важное правило этого дня:

- product не найден -> `404`
- product существует, но принадлежит другому seller -> тоже `404`

Почему не `403`:

- `403` подтверждает, что ресурс существует;
- это помогает enumeration-атакам;
- а `404` делает «чужой» ресурс неотличимым от несуществующего.

## Что уже есть в проекте

Ты уже можешь опереться на готовые части:

- `productPublicSelect` — публичная проекция продукта;
- `mapProductToPublicRecord()` — mapper в API-вид;
- `PublicProductRecord` — тип public ответа;
- `AuthService` и `SellerContext` из Task 1;
- `deletedAt` и скрытие soft-deleted строк из Task 3.

## Какие типы нужно добавить

В `products.types.ts` удобно добавить тип результата ownership check:

```ts
export type OwnedProductRecord = {
  id: string;
  sellerId: string;
  deletedAt: Date | null;
  updatedAt: Date;
};
```

А тип входа create endpoint лучше не дублировать вручную, а уже взять из Task 2:

```ts
export type CreateSellerProductInput = z.infer<typeof createSellerProductBodySchema>;
```

## Шаг 1. Реализуй `checkOwnership(...)`

Этот helper должен жить внутри `ProductsService` и делать одну четкую вещь: находить продукт только если он:

- существует;
- принадлежит этому seller;
- не удален (`deletedAt: null`).

Ориентир:

```ts
private async checkOwnership(
  productId: string,
  sellerId: string,
): Promise<OwnedProductRecord> {
  const product = await this.db.product.findFirst({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
    },
    select: {
      id: true,
      sellerId: true,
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

### Почему здесь `findFirst`, а не `findUnique`

Потому что у нас три условия сразу:

- `id`
- `sellerId`
- `deletedAt: null`

Это не один уникальный lookup, а комбинация условий. Поэтому `findFirst` здесь нормальный и понятный инструмент.

## Шаг 2. Вынеси сборку create payload в отдельный helper

Новый файл:

```txt
apps/mercato-api/src/modules/products/products.write.ts
```

Зачем он нужен:

- чтобы Prisma `data` не размазывался по service methods;
- чтобы transport input и persistence mapping были разделены;
- чтобы этот код было легче тестировать и читать.

Пример:

```ts
import type { Prisma } from '@prisma/client';
import type { CreateSellerProductInput } from './products.types';

export function buildCreateProductData(
  input: CreateSellerProductInput,
  sellerId: string,
): Prisma.ProductCreateInput {
  const scalarData = {
    slug: input.slug,
    name: input.name,
    description: input.description ?? null,
    priceCents: input.priceCents,
    currency: input.currency.toUpperCase(),
    stock: input.stock,
  } satisfies Pick<
    Prisma.ProductUncheckedCreateInput,
    'slug' | 'name' | 'description' | 'priceCents' | 'currency' | 'stock'
  >;

  return {
    ...scalarData,
    seller: { connect: { id: sellerId } },
    category: { connect: { id: input.categoryId } },
  };
}
```

### Почему `sellerId` не берется из body

Потому что seller identity уже пришла из auth stub:

```ts
const { sellerId } = res.locals.sellerContext;
```

Если бы клиент мог сам прислать `sellerId`, он мог бы создавать товары «от имени» другого продавца.

## Шаг 3. Реализуй `createSellerProduct(...)`

Метод сервиса должен:

1. принять `sellerId` и уже валидированный `input`;
2. собрать Prisma `data` через builder;
3. создать запись;
4. вернуть public shape.

Ориентир:

```ts
async createSellerProduct(
  sellerId: string,
  input: CreateSellerProductInput,
): Promise<PublicProductRecord> {
  const data = buildCreateProductData(input, sellerId);

  const product = await this.db.product.create({
    data,
    select: productPublicSelect,
  });

  return mapProductToPublicRecord(product);
}
```

## Шаг 4. Добавь controlled обработку конфликта по `slug`

`slug` в текущей схеме уникален.

Если seller попытается создать продукт с уже занятым `slug`, Prisma кинет known request error. Его нужно перевести в controlled `409 Conflict`, а не отдавать как сырой `500`.

Ориентир:

```ts
try {
  // create logic
} catch (error) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    throw new ConflictError('A product with this slug already exists');
  }

  throw error;
}
```

## Шаг 5. Подключи `POST /api/v1/seller/products`

В `seller.products.router.ts` добавь route:

```ts
router.post(
  '/',
  validate({ body: createSellerProductBodySchema }),
  async (req, res, next) => {
    try {
      const { sellerId } = res.locals.sellerContext;
      const input =
        res.locals.validated.body as CreateSellerProductInput;

      const product = await deps.productsService.createSellerProduct(
        sellerId,
        input,
      );

      res.status(201).json({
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

### Почему `201`, а не `200`

`201 Created` лучше выражает смысл операции: ресурс был создан.

## Подводные камни

### Ошибка 1. Делать ownership check в controller, а не в service

Так его легче забыть на другом route. Правило собственности должно жить рядом с самой бизнес-операцией.

### Ошибка 2. Возвращать raw Prisma model после create

Day 4 уже перевел read-side на public projection. Write-side должен использовать тот же public contract.

### Ошибка 3. Кастовать validated body в `Prisma.ProductCreateInput`

Это плохой shortcut. DTO и Prisma input — не одно и то же. Между ними должен стоять явный builder.

## Как проверить

После этого шага:

- seller может создать товар только «от своего имени»;
- `sellerId` не приходит из body;
- уникальный конфликт по `slug` не уходит в `500`;
- response после create имеет тот же public shape, что и read endpoints.

Пример ручной проверки:

```bash
curl -i -X POST http://localhost:3000/api/v1/seller/products           -H "Content-Type: application/json"           -H "x-seller-id: SELLER_ID"           -d '{
    "categoryId": "CATEGORY_UUID",
    "slug": "my-first-product",
    "name": "My First Product",
    "priceCents": 1500,
    "currency": "USD",
    "stock": 5
  }'
```

## Короткий чеклист

- [ ] в `ProductsService` есть `checkOwnership(...)`
- [ ] в `products.write.ts` есть `buildCreateProductData(...)`
- [ ] `createSellerProduct(...)` возвращает public shape
- [ ] `POST /api/v1/seller/products` подключен через `validate(...)`
- [ ] `sellerId` не читается из body
- [ ] конфликт по `slug` маппится в controlled `409`
