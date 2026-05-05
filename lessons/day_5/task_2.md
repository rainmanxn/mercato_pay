# Day 5 · Task 2

## Цель

Зафиксировать write-side HTTP contract для seller product endpoints: какие поля можно присылать, какие нельзя, как выглядит partial update и где проходит validation boundary.

После этой задачи должно быть ясно:

- какие payloads принимает `POST /api/v1/seller/products`;
- какие payloads принимает `PATCH /api/v1/seller/products/:id`;
- как отдельно обновляется stock;
- какие поля seller не имеет права менять напрямую;
- как DTO whitelist защищает Prisma от `req.body`-driven update.

## Почему это отдельный шаг

Самая опасная ошибка Day 5:

- быстро принять `req.body`;
- пробросить его в `prisma.product.create()` или `prisma.product.update()`;
- случайно разрешить клиенту прислать `sellerId`, `deletedAt`, `createdAt`, `updatedAt` или вообще лишние поля.

Write-side без явного DTO contract быстро превращается в API, где:

- backend теряет контроль над публичным contract;
- миграции ломают старые запросы молча;
- лишнее поле либо silently ignored, либо утекает глубже;
- authorization и invariants становятся хрупкими.

## Какие endpoints покрываем

Day 5 требует четыре seller write endpoints:

- `POST /api/v1/seller/products`
- `PATCH /api/v1/seller/products/:id`
- `PATCH /api/v1/seller/products/:id/stock`
- `DELETE /api/v1/seller/products/:id`

В этой задаче нужно закрыть contract для первых трех. `DELETE` body не требует.

## Что именно нужно сделать

### 1. Добавь отдельные Zod schema для write-side

Практичное место:

```txt
apps/mercato-api/src/modules/products/products.schemas.ts
```

Либо, если файл уже сильно вырос:

```txt
apps/mercato-api/src/modules/products/products.write.schemas.ts
```

Это допустимо как локальное структурное улучшение.

Нужны как минимум:

- `sellerProductParamsSchema`
- `createSellerProductBodySchema`
- `updateSellerProductBodySchema`
- `updateSellerProductStockBodySchema`

### 2. Зафиксируй whitelist для create

Для `POST /seller/products` seller должен уметь присылать только:

- `categoryId`
- `slug`
- `name`
- `description`
- `priceCents`
- `currency`
- `stock`

Seller не должен иметь права прислать:

- `id`
- `sellerId`
- `createdAt`
- `updatedAt`
- `deletedAt`

Минимальная идея:

```ts
export const createSellerProductBodySchema = z
  .object({
    categoryId: z.string().uuid(),
    slug: z.string().trim().min(3).max(120),
    name: z.string().trim().min(1).max(160),
    description: z.string().trim().max(2000).nullable().optional(),
    priceCents: z.coerce.number().int().min(0),
    currency: z.string().trim().length(3),
    stock: z.coerce.number().int().min(0),
  })
  .strict();
```

Почему `.strict()` обязательно:

- unknown fields не должны quietly исчезать;
- клиент сразу видит, что нарушил contract;
- это защищает write whitelist и упрощает support/debug.

### 3. Зафиксируй PATCH semantics

Для `PATCH /seller/products/:id` нужно разрешить только partial update:

- прислано поле -> оно может измениться;
- поле не прислано -> оно не должно трогаться;
- `undefined` не должен превращаться в “стереть все”.

Направление:

```ts
export const updateSellerProductBodySchema = z
  .object({
    categoryId: z.string().uuid().optional(),
    slug: z.string().trim().min(3).max(120).optional(),
    name: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    priceCents: z.coerce.number().int().min(0).optional(),
    currency: z.string().trim().length(3).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });
```

Почему нужен отдельный stock endpoint, если `stock` можно держать и здесь:

- curriculum явно требует `PATCH /:id/stock`;
- inventory update обычно имеет свой security и audit trail;
- на интервью полезно показать, что “массовое редактирование продукта” и “inventory mutation” не всегда одна и та же операция.

### 4. Сделай compile-time whitelist, а не только runtime whitelist

Это уже часть Production Upgrade V2.

В `products.types.ts` выведи DTO types не вручную, а через Prisma input utility types.

Направление:

```ts
type WritableProductFields = Pick<
  Prisma.ProductCreateInput,
  'slug' | 'name' | 'description' | 'priceCents' | 'currency' | 'stock'
>;
```

А для relation input можно держать отдельный transport field:

```ts
type ProductCategoryReference = {
  categoryId: string;
};
```

Идея здесь такая:

- если поле исчезнет из Prisma schema;
- или его тип поменяется;
- TypeScript должен сломаться в compile time.

То есть DTO contract должен быть привязан к domain model, но не равен ей полностью.

### 5. Отдельно опиши stock payload

Для `PATCH /seller/products/:id/stock` лучше сделать явный body и не держать `stock` в общем PATCH:

```ts
export const updateSellerProductStockBodySchema = z
  .object({
    stock: z.coerce.number().int().min(0),
  })
  .strict();
```

Почему отдельный DTO лучше общего:

- endpoint проще читать;
- аудит логичнее;
- business rule “stock не может быть отрицательным” живет в одном месте;
- меньше шанс случайно разрешить price/name update там, где его быть не должно.

## Дополнительное правило Day 5

Никогда не делай так:

```ts
await prisma.product.update({
  where: { id },
  data: req.body,
});
```

Даже если перед этим был Zod parse.

Почему это все еще плохо:

- `req.body` транспортный объект, не service input;
- поле может пройти parse, но не должно попасть в Prisma;
- business rule и persistence rule должны сходиться в одном явном builder-е.

## Как проверить

- create DTO отклоняет лишние поля;
- patch DTO отклоняет пустой body;
- stock DTO не принимает отрицательные числа;
- DTO types привязаны к Prisma model через `Pick<>` или родственные utility types;
- controller читает только `res.locals.validated`.

**Что такое `res.locals.validated`?**  
Это объект, который заполняет middleware валидации (из Day 4). Схема работы:

```
HTTP request
  ↓
validateRequest middleware  ← парсит body/params через Zod, кладет результат в res.locals.validated
  ↓
controller handler          ← берет данные из res.locals.validated, а не из req.body напрямую
```

Если валидатор не добавлен — `res.locals.validated` будет `undefined` и handler упадет. Убедись, что `validateRequest(schema)` стоит перед каждым write handler в router.

**Заметка про `Pick<Prisma.ProductCreateInput, ...>`** — этот раздел (§4) использует продвинутый TypeScript. Если это пока непонятно, пропусти и вернись позже. Главное — не передавать `req.body` напрямую в Prisma.

## Короткий чеклист

- [ ] созданы Zod schema для create/update/stock update
- [ ] write DTO используют strict whitelist
- [ ] PATCH описан как partial update, а не как “частичный PUT”
- [ ] compile-time typing DTO связан с Prisma input types
- [ ] ни один write endpoint не опирается на raw `req.body`

---

## Подсказка: полная реализация

### `apps/mercato-api/src/modules/products/products.write.schemas.ts` (новый файл)

```ts
import { z } from 'zod';

export const sellerProductParamsSchema = z.object({
  id: z.string().uuid(),
});

export const createSellerProductBodySchema = z
  .object({
    categoryId: z.string().uuid(),
    slug: z.string().trim().min(3).max(120),
    name: z.string().trim().min(1).max(160),
    description: z.string().trim().max(2000).nullable().optional(),
    priceCents: z.coerce.number().int().min(0),
    currency: z.string().trim().length(3),
    stock: z.coerce.number().int().min(0),
  })
  .strict();

export const updateSellerProductBodySchema = z
  .object({
    categoryId: z.string().uuid().optional(),
    slug: z.string().trim().min(3).max(120).optional(),
    name: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    priceCents: z.coerce.number().int().min(0).optional(),
    currency: z.string().trim().length(3).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const updateSellerProductStockBodySchema = z
  .object({
    stock: z.coerce.number().int().min(0),
  })
  .strict();
```

Все четыре схемы из этого файла будут импортированы в `seller.products.router.ts` при добавлении handlers в Tasks 4–6.
