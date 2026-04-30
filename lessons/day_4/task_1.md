# Day 4 · Task 1

## Цель

Поставить строгую валидацию на входе catalog API до того, как query params попадут в service layer.

После этой задачи в проекте должны появиться:

- `apps/mercato-api/src/middleware/validate.middleware.ts`;
- Zod schema для `GET /api/v1/products`;
- Zod schema для `GET /api/v1/products/:id`;
- внятные error codes для invalid query, invalid cursor и limit overflow;
- единая точка, где query string превращается в typed input.

## Почему это первый шаг Day 4

Day 4 по `CURRICULUM.md` — это первый настоящий vertical slice: `validated input -> query -> shaped response`.

Если начать сразу с Prisma query, без validation boundary:

- `limit`, `minPrice`, `maxPrice` останутся строками;
- `sortBy` и `order` смогут принять мусор;
- tampered `cursor` дойдет до service и начнет ломать pagination logic;
- controller снова станет местом для ручных `if`-проверок.

## Что именно валидируем

Для `GET /api/v1/products` нужны такие query params:

- `limit`
- `cursor`
- `category`
- `seller`
- `minPrice`
- `maxPrice`
- `sortBy`
- `order`
- `search`

Для `GET /api/v1/products/:id` нужен валидный `id` в `params`.

## Шаги

### 1. Создай generic validation middleware

Файл:

```txt
apps/mercato-api/src/middleware/validate.middleware.ts
```

Минимальная идея:

```ts
import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import { ValidationError } from "../common/errors";

type ValidationSchemas = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
};

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, res, next) => {
    const parsedQuery = schemas.query?.safeParse(req.query);
    const parsedParams = schemas.params?.safeParse(req.params);
    const parsedBody = schemas.body?.safeParse(req.body);

    const failed = [parsedQuery, parsedParams, parsedBody].find(
      (result) => result && !result.success,
    );

    if (failed && !failed.success) {
      next(
        new ValidationError("Request validation failed", failed.error.flatten()),
      );
      return;
    }

    res.locals.validated = {
      query: parsedQuery?.success ? parsedQuery.data : undefined,
      params: parsedParams?.success ? parsedParams.data : undefined,
      body: parsedBody?.success ? parsedBody.data : undefined,
    };

    next();
  };
}
```

Почему `res.locals.validated`, а не прямой mutation `req.query`:

- не теряешь исходный Express shape;
- не нужно кастовать `req.query` по всему коду;
- controller/service получают уже узкий typed contract.

### 2. Создай schema для products query

Файл:

```txt
apps/mercato-api/src/modules/products/products.schemas.ts
```

Минимальный состав:

```ts
import { z } from "zod";

export const productSortBySchema = z.enum(["name", "price", "createdAt"]);
export const sortOrderSchema = z.enum(["asc", "desc"]);

export const productListQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    cursor: z.string().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    seller: z.string().trim().min(1).optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    sortBy: productSortBySchema.optional().default("createdAt"),
    order: sortOrderSchema.optional().default("desc"),
    search: z.string().trim().min(1).max(120).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.minPrice !== undefined &&
      value.maxPrice !== undefined &&
      value.minPrice > value.maxPrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["minPrice"],
        message: "minPrice must be less than or equal to maxPrice",
      });
    }
  });
```

Почему `.strict()` важен:

- unknown query fields не должны silently ignored;
- это закрывает production-case из curriculum: unknown filters нужно явно reject;
- фронтенд быстрее замечает typo в contract.

### 3. Добавь schema для `:id`

В тот же `products.schemas.ts`:

```ts
export const productByIdParamsSchema = z.object({
  id: z.string().trim().min(1),
});
```

Если позже `id` станет UUID-only, меняешь правило в одном месте.

### 4. Выведи TypeScript types из схем

Обнови:

```txt
apps/mercato-api/src/modules/products/products.types.ts
```

Цель:

```ts
import type { z } from "zod";

import {
  productByIdParamsSchema,
  productListQuerySchema,
} from "./products.schemas";

export type ProductByIdParams = z.infer<typeof productByIdParamsSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
```

Это соответствует правилу из `lessons/README.md`: когда появились Zod schemas, типы нужно infer, а не дублировать руками.

### 5. Подключи middleware в router

Файл:

```txt
apps/mercato-api/src/modules/products/products.router.ts
```

Смысл:

```ts
productsRouter.get("/", validate({ query: productListQuerySchema }), handleListProducts);
productsRouter.get(
  "/:id",
  validate({ params: productByIdParamsSchema }),
  handleGetProductById,
);
```

Теперь controller больше не должен разбирать сырые строки.

## Error contract note

С Day 4 `CURRICULUM.md` уже требует production-style error handling:

- limit overflow должен возвращать понятный код, а не generic 500;
- tampered cursor должен маппиться в controlled validation/business error;
- в идеале каталог ошибок должен начать жить отдельно, например в:

```txt
apps/mercato-api/src/errors/codes.ts
```

Минимум для этого дня:

- `INVALID_QUERY`
- `INVALID_CURSOR`
- `MAX_LIMIT_EXCEEDED`

Если пока оставляешь legacy Day 2 error shape, зафиксируй это как временный compatibility layer. Канонический приоритет все равно у `CURRICULUM.md`.

## Как проверить

- `GET /api/v1/products?limit=20` проходит;
- `GET /api/v1/products?limit=999` не проходит;
- `GET /api/v1/products?foo=bar` не проходит;
- `GET /api/v1/products?minPrice=2000&maxPrice=1000` не проходит;
- `GET /api/v1/products/:id` не доходит до service с пустым `id`.

## Короткий чеклист

- [ ] `validate.middleware.ts` создан
- [ ] `productListQuerySchema` создан
- [ ] `productByIdParamsSchema` создан
- [ ] типы выводятся через `z.infer`
- [ ] unknown query params режутся на boundary
- [ ] controller больше не зависит от сырых строк в `req.query`
