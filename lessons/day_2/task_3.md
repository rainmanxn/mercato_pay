# Day 2 · Task 3

## Цель

Проверить HTTP error contract через временный debug endpoint.

После Task 1, Task 2 и Task 2.1 в проекте уже должны быть:

- `requestIdMiddleware`;
- `requestLogger`;
- `errorMiddleware`;
- классы ошибок в `common/errors.ts`;
- централизованный `API_V1_PREFIX`;
- feature-based structure для business routes.

Task 3 нужен, чтобы убедиться: все эти части работают вместе, а не просто существуют в файлах.

## Что нужно сделать

Создать временный debug router, который умеет бросать все Day 2 error types:

- `ValidationError` → `422`;
- `UnauthorizedError` → `401`;
- `ForbiddenError` → `403`;
- `NotFoundError` → `404`;
- `ConflictError` → `409`;
- обычный `Error` → `500`.

Публичный endpoint:

```txt
GET /api/v1/debug/errors/:type
```

Примеры:

```txt
GET /api/v1/debug/errors/validation
GET /api/v1/debug/errors/unauthorized
GET /api/v1/debug/errors/forbidden
GET /api/v1/debug/errors/not-found
GET /api/v1/debug/errors/conflict
GET /api/v1/debug/errors/unhandled
```

## Где должен жить debug code

Debug route не является business feature, поэтому не кладем его в `src/modules/`.

Используй отдельную папку:

```txt
apps/mercato-api/src/debug/
└── debug-errors.router.ts
```

Почему так:

- `modules/` оставляем для business features: `products`, `categories`, позже `auth`, `cart`, `checkout`;
- debug route нужен только для проверки контракта;
- его будет легко удалить после Boss Fight или перед production deployment.

## Шаги

### 1. Создай debug router

Файл:

```txt
apps/mercato-api/src/debug/debug-errors.router.ts
```

Код:

```ts
import { Router } from "express";

import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../common/errors";

export const debugErrorsRouter = Router();

debugErrorsRouter.get("/errors/:type", (req, _res) => {
  switch (req.params.type) {
    case "validation":
      throw new ValidationError("Validation failed");
    case "unauthorized":
      throw new UnauthorizedError("Unauthorized");
    case "forbidden":
      throw new ForbiddenError("Forbidden");
    case "not-found":
      throw new NotFoundError("Not found");
    case "conflict":
      throw new ConflictError("Conflict");
    case "unhandled":
      throw new Error("Unexpected failure");
    default:
      throw new NotFoundError("Debug error type not found");
  }
});
```

Почему так:

- один endpoint проверяет все error classes;
- `default` тоже контролируемый `404`, а не случайный `500`;
- `unhandled` специально проверяет fallback в `errorMiddleware`.

### 2. Подключи router в `app.ts`

Файл:

```txt
apps/mercato-api/src/app.ts
```

Добавь import:

```ts
import { debugErrorsRouter } from "./debug/debug-errors.router";
```

Смонтируй debug router под `API_V1_PREFIX`:

```ts
app.use(`${API_V1_PREFIX}/debug`, debugErrorsRouter);
```

Порядок должен остаться таким:

```ts
app.use(healthRouter);
app.use(`${API_V1_PREFIX}/products`, productsRouter);
app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);
app.use(`${API_V1_PREFIX}/debug`, debugErrorsRouter);
app.use(errorMiddleware);
```

Почему так:

- debug endpoint относится к HTTP contract и должен проходить через тот же `/api/v1`;
- `errorMiddleware` обязан оставаться последним;
- `requestIdMiddleware` и `requestLogger` уже стоят раньше, значит debug errors тоже получат request id и логи.

### 3. Проверь ответы руками

Запусти API:

```bash
pnpm --filter mercado-api dev
```

Проверь:

```bash
curl -i http://localhost:3000/api/v1/debug/errors/validation
curl -i http://localhost:3000/api/v1/debug/errors/unauthorized
curl -i http://localhost:3000/api/v1/debug/errors/forbidden
curl -i http://localhost:3000/api/v1/debug/errors/not-found
curl -i http://localhost:3000/api/v1/debug/errors/conflict
curl -i http://localhost:3000/api/v1/debug/errors/unhandled
```

Ожидаемые статусы:

```txt
validation   -> 422
unauthorized -> 401
forbidden    -> 403
not-found    -> 404
conflict     -> 409
unhandled    -> 500
```

Ожидаемый формат known errors:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "requestId": "uuid"
  }
}
```

Ожидаемый формат unhandled error:

```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "Internal server error",
    "requestId": "uuid"
  }
}
```

## Что смотреть в логах

Для каждого запроса должен быть один `requestId`.

Этот же `requestId` должен быть:

- в response header `x-request-id`;
- в JSON body `error.requestId`;
- в request log line.

Для `unhandled` ошибки должен появиться отдельный `logger.error` с сообщением:

```txt
Unhandled application error
```

Для controlled `AppError` отдельный `logger.error` не нужен. Они уже видны через request completion log со статусом `4xx`.

## Обнови API contract

Файл:

```txt
docs/architecture/api-contract.md
```

Добавь короткий раздел:

```md
## Debug Error Route

During Day 2 only, the API may expose `GET /api/v1/debug/errors/:type` to verify the error contract manually.

This route exists to test request IDs, known application errors, and unhandled error fallback behavior.
It must not become part of the permanent public API.
```

Почему так:

- следующий разработчик поймет, зачем существует debug route;
- временный endpoint не будет случайно принят за product feature.

## Как проверить

1. `pnpm type-check`
2. `pnpm --filter mercato-api build`
3. `pnpm --filter mercado-api dev`
4. Проверить все debug endpoints через `curl -i`.
5. Сравнить `x-request-id`, `error.requestId` и request logs.

## Короткий чеклист

- [ ] создан `src/debug/debug-errors.router.ts`
- [ ] debug router подключен под `${API_V1_PREFIX}/debug`
- [ ] `errorMiddleware` остался последним
- [ ] все five `AppError` types возвращают правильный HTTP status
- [ ] unhandled `Error` возвращает `500`
- [ ] `requestId` совпадает в header, body и логах
- [ ] `docs/architecture/api-contract.md` объясняет temporary debug route
