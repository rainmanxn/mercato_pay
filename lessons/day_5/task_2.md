# Day 5 · Task 2

## Цель

Зафиксировать write-side HTTP contract для seller product endpoints: какие поля можно присылать, какие нельзя, где проходит validation boundary и почему нельзя отправлять `req.body` в Prisma напрямую.

После этой задачи должно быть ясно:

- какие payloads принимает `POST /api/v1/seller/products`;
- какие payloads принимает `PATCH /api/v1/seller/products/:id`;
- какой body принимает `PATCH /api/v1/seller/products/:id/stock`;
- какие поля seller **не имеет права** задавать вручную;
- как `validate(...)` и `res.locals.validated` защищают write-side.

## Что уже есть

В проекте уже есть generic middleware:

```ts
validate({ body, query, params })
```

Оно:

1. парсит входящие данные через Zod;
2. если данные невалидны — кидает controlled `ValidationError`;
3. если валидны — кладет результат в `res.locals.validated`.

Это правило Day 4 никуда не делось. На Day 5 оно становится еще важнее, потому что речь идет уже не о чтении, а об изменении данных.

## Почему эта задача идет раньше реализации handlers

Для новичка самый опасный write-side анти-паттерн выглядит так:

```ts
await prisma.product.create({
  data: req.body,
});
```

Почему это плохо:

- клиент начинает диктовать форму persistence-данных;
- можно случайно разрешить `sellerId`, `deletedAt`, `createdAt`, `updatedAt`;
- при изменении Prisma schema API тоже меняется «само собой», без явного решения;
- authorization и business rules становятся хрупкими.

Сначала мы фиксируем контракт. Только потом пишем сервисы и handlers.

## Какие endpoints покрываем

Day 5 требует четыре seller write endpoints:

- `POST /api/v1/seller/products`
- `PATCH /api/v1/seller/products/:id`
- `PATCH /api/v1/seller/products/:id/stock`
- `DELETE /api/v1/seller/products/:id`

В этой задаче нам нужно описать payload contract для первых трех. Для `DELETE` body не нужен.

## Где хранить write-side схемы

Самый понятный вариант для этого дня — отдельный файл:

```txt
apps/mercato-api/src/modules/products/products.write.schemas.ts
```

Почему отдельный файл лучше, чем всё складывать в `products.schemas.ts`:

- read-side и write-side разделены визуально;
- файл легче читать;
- в Day 5 много новых схем, и не хочется смешивать catalog read contract с seller mutation contract.

## Шаг 1. Опиши params schema

Для write endpoints с `:id` нужен один и тот же contract:

```ts
export const sellerProductParamsSchema = z.object({
  id: z.string().uuid(),
});
```

Почему UUID нужно валидировать сразу:

- handler не должен получать мусорные id;
- Prisma не должна первой узнавать, что id был сломан;
- ошибки должны быть controlled `422`, а не случайными `500`.

## Шаг 2. Опиши create body schema

Для `POST /api/v1/seller/products` seller должен присылать только эти поля:

- `categoryId`
- `slug`
- `name`
- `description`
- `priceCents`
- `currency`
- `stock`

Минимальная схема:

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

Что здесь важно для новичка:

- `z.coerce.number()` превращает строку из HTTP в число;
- `.int()` запрещает дробные значения вроде `19.99`;
- `.min(0)` не пускает отрицательные значения;
- `.strict()` запрещает лишние поля.

### Какие поля клиент не должен присылать

Никогда не разрешай в create body:

- `id`
- `sellerId`
- `createdAt`
- `updatedAt`
- `deletedAt`

Почему:

- `id`, `createdAt`, `updatedAt` создает сервер;
- `deletedAt` вообще внутреннее поле soft delete;
- `sellerId` приходит из auth context, а не из body.

## Шаг 3. Опиши общий PATCH body schema

Для `PATCH /api/v1/seller/products/:id` нам нужен **partial update**, то есть разрешены только те поля, которые реально можно менять через общий edit endpoint.

Для этого дня лучше **не включать `stock`** в общий PATCH. Stock будет жить в отдельном endpoint.

Ориентир:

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

### Почему PATCH отличается от POST

В `POST` все обязательные поля должны прийти сразу.

В `PATCH` логика другая:

- поле пришло -> можно обновить;
- поле не пришло -> не трогаем;
- пустой body -> это ошибка, потому что обновлять нечего.

### Почему `description` может быть `null`

Это отдельная тонкость, которую новичок часто пропускает.

Если клиент прислал:

```json
{ "description": null }
```

это означает «очистить описание».

А если поле `description` вообще не прислали, это означает «оставить как есть».

Поэтому `null` и `undefined` — не одно и то же.

## Шаг 4. Опиши stock PATCH body отдельно

Для `PATCH /api/v1/seller/products/:id/stock` нужен очень узкий contract:

```ts
export const updateSellerProductStockBodySchema = z
  .object({
    stock: z.coerce.number().int().min(0),
  })
  .strict();
```

Почему это отдельный endpoint:

- inventory change — отдельное бизнес-действие;
- его проще логировать;
- его проще тестировать;
- так меньше шанс случайно разрешить изменение лишних полей.

## Шаг 5. Выведи типы из схем

В `products.types.ts` не нужно вручную переписывать те же поля второй раз. Самый простой и безопасный путь — использовать `z.infer`.

Пример:

```ts
import type { z } from 'zod';
import {
  createSellerProductBodySchema,
  sellerProductParamsSchema,
  updateSellerProductBodySchema,
  updateSellerProductStockBodySchema,
} from './products.write.schemas';

export type SellerProductParams = z.infer<typeof sellerProductParamsSchema>;
export type CreateSellerProductInput = z.infer<typeof createSellerProductBodySchema>;
export type UpdateSellerProductInput = z.infer<typeof updateSellerProductBodySchema>;
export type UpdateSellerProductStockInput = z.infer<
  typeof updateSellerProductStockBodySchema
>;
```

Почему это лучше ручного дублирования:

- schema и type не расходятся;
- меняешь Zod schema — TypeScript type обновляется автоматически;
- меньше шансов забыть одно поле в одном из мест.

## Шаг 6. Добавь compile-time guard для builder-ов

Это более продвинутый, но очень полезный шаг.

Идея такая: DTO мы выводим из Zod, а **builder**, который собирает Prisma `data`, дополнительно страхуем через `satisfies`.

Пример для create:

```ts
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
```

Что это дает:

- если тип поля в Prisma schema изменится, TypeScript это подсветит;
- если ты случайно попробуешь положить лишнее поле, TypeScript тоже это увидит;
- при этом сам DTO остается понятным, потому что строится из Zod, а не из сложных Prisma utility types.

> Если `satisfies` пока кажется сложным, это нормально. Для новичка важнее понять саму идею: transport contract и Prisma `data` должны быть явно описаны, а не вытекать друг из друга автоматически.

## Что такое `res.locals.validated`

Это объект, который заполняет middleware `validate(...)`.

Схема движения данных такая:

```txt
HTTP request
  ↓
validate({ body, params })
  ↓
res.locals.validated
  ↓
handler
  ↓
service
```

То есть controller/handler больше не читает сырые `req.body` и `req.params`. Он работает только с уже проверенными данными.

## Как это выглядит в router

Пример для create endpoint:

```ts
router.post(
  '/',
  validate({ body: createSellerProductBodySchema }),
  async (req, res, next) => {
    const input = res.locals.validated.body as CreateSellerProductInput;
    // передать input в service
  },
);
```

Пример для PATCH stock endpoint:

```ts
router.patch(
  '/:id/stock',
  validate({
    params: sellerProductParamsSchema,
    body: updateSellerProductStockBodySchema,
  }),
  async (req, res, next) => {
    const { id } = res.locals.validated.params as SellerProductParams;
    const { stock } =
      res.locals.validated.body as UpdateSellerProductStockInput;
  },
);
```

## Подводные камни

### Ошибка 1. Оставить `stock` и в общем PATCH, и в `/stock`

Так можно сделать технически, но это размывает контракт. На Day 5 лучше выбрать одно правило и держать его последовательно: stock меняется только через `PATCH /:id/stock`.

### Ошибка 2. Дублировать поля и в schema, и в type вручную

Это почти гарантированный источник рассинхронизации. Лучше `z.infer`.

### Ошибка 3. Использовать несуществующий helper `validateRequest(...)`

В этом репозитории актуальный helper называется именно `validate(...)`.

## Как проверить

После этого шага у тебя должно быть так:

- create schema отклоняет лишние поля;
- general PATCH schema отклоняет пустой body;
- stock schema не принимает отрицательные значения;
- типы для handlers выводятся из Zod схем;
- handlers читают данные из `res.locals.validated`.

## Короткий чеклист

- [ ] создан `products.write.schemas.ts`
- [ ] есть `sellerProductParamsSchema`
- [ ] есть `createSellerProductBodySchema`
- [ ] есть `updateSellerProductBodySchema` без `stock`
- [ ] есть `updateSellerProductStockBodySchema`
- [ ] входные типы выводятся через `z.infer`
- [ ] Prisma builder-ы дополнительно страхуются compile-time guard через `satisfies`
