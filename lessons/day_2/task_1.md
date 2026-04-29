# Day 2 · Task 1

## Цель

Сделать две основы API:

1. у каждого запроса есть `x-request-id`;
2. все ошибки возвращаются в одном JSON-формате.

Итог дня по `CURRICULUM.md`:

- middleware для request ID;
- central error middleware;
- классы ошибок;
- stub routes;
- `docs/architecture/api-contract.md`.

## Что уже есть

- `app.ts` уже подключает `express.json()`, `requestLogger`, `healthRouter`;
- `logger.ts` уже есть;
- в рабочем дереве уже есть черновики:
  - `apps/mercato-api/src/middleware/request-id.middleware.ts`
  - `apps/mercato-api/src/types/express.d.ts`

## Целевой формат ошибки

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Product not found",
    "requestId": "uuid"
  }
}
```

`details` можно добавлять опционально.

## Шаги

### 1. Подготовь место для `requestId`

Файл: `apps/mercato-api/src/types/express.d.ts`

Код:

```ts
declare global {
  namespace Express {
    interface Request {
      id?: string;
    }
  }
}

export {};
```

Почему так:

- `req.id` станет общей точкой доступа для logger и error middleware;
- типы не будут ругаться на кастомное поле.

### 2. Сделай middleware для `x-request-id`

Файл: `apps/mercato-api/src/middleware/request-id.middleware.ts`

Код:

```ts
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

function getHeaderRequestId(value?: string | string[]): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(value)) {
    const firstValid = value.find((item) => item.trim().length > 0);
    return firstValid ?? null;
  }

  return null;
}

export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = getHeaderRequestId(req.headers["x-request-id"]) ?? randomUUID();

  req.id = requestId;
  res.locals.requestId = requestId;
  res.setHeader("x-request-id", requestId);

  next();
}
```

Почему так:

- если клиент уже прислал ID, сохраняешь его;
- если нет, создаешь новый;
- один и тот же ID сразу доступен в запросе, в ответе и дальше в middleware.

### 3. Подключи middleware в правильном порядке

Файл: `apps/mercato-api/src/app.ts`

Код:

```ts
import express, { type Express } from "express";

import { errorMiddleware } from "./middleware/error.middleware";
import { requestIdMiddleware } from "./middleware/request-id.middleware";
import { requestLogger } from "./middleware/requestLogger";
import { categoriesRouter } from "./routes/categories";
import { healthRouter } from "./routes/health";
import { productsRouter } from "./routes/products";

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use(requestIdMiddleware);
  app.use(requestLogger);

  app.use(healthRouter);
  app.use(productsRouter);
  app.use(categoriesRouter);

  app.use(errorMiddleware);

  return app;
}
```

Почему так:

- logger должен видеть готовый `requestId`;
- error middleware обязан стоять последним.

### 4. Добавь `requestId` в логирование

Файл: `apps/mercato-api/src/middleware/requestLogger.ts`

Код:

```ts
import type { NextFunction, Request, Response } from "express";

import { logger } from "../config/logger";

type RequestLogLevel = "info" | "warn" | "error";

function getRequestLogLevel(statusCode: number): RequestLogLevel {
  if (statusCode >= 500) return "error";
  if (statusCode >= 400) return "warn";
  return "info";
}

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const startedAt = Date.now();
  const requestId = req.id ?? res.locals.requestId;

  logger.info(
    {
      requestId,
      method: req.method,
      url: req.originalUrl,
    },
    "request started",
  );

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    const level = getRequestLogLevel(res.statusCode);

    logger[level](
      {
        requestId,
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
      },
      "request completed",
    );
  });

  next();
}
```

Почему так:

- у старта и завершения запроса один и тот же `requestId`;
- по этому ID потом ищется весь след запроса в логах.

### 5. Создай классы ошибок

Файл: `apps/mercato-api/src/common/errors.ts`

Код:

```ts
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: unknown) {
    super(422, "VALIDATION_ERROR", message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized", details?: unknown) {
    super(401, "UNAUTHORIZED", message, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden", details?: unknown) {
    super(403, "FORBIDDEN", message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found", details?: unknown) {
    super(404, "NOT_FOUND", message, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict", details?: unknown) {
    super(409, "CONFLICT", message, details);
  }
}
```

Почему так:

- роуты бросают смысловые ошибки, а не собирают ответ вручную;
- статус и `error.code` живут в одном месте.

### 6. Сделай central error middleware

Файл: `apps/mercato-api/src/middleware/error.middleware.ts`

Код:

```ts
import type { NextFunction, Request, Response } from "express";

import { AppError } from "../common/errors";
import { logger } from "../config/logger";

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.id ?? res.locals.requestId ?? "unknown";

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details !== undefined ? { details: error.details } : {}),
        requestId,
      },
    });
    return;
  }

  logger.error(
    {
      requestId,
      error,
    },
    "Unhandled application error",
  );

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error",
      requestId,
    },
  });
}
```

Почему так:

- все known errors отдаются единообразно;
- неожиданные ошибки не раскрывают внутренности наружу;
- `requestId` всегда попадает в ответ.

### 7. Добавь stub routes

Файлы:

- `apps/mercato-api/src/routes/products.ts`
- `apps/mercato-api/src/routes/categories.ts`

Код `products.ts`:

```ts
import { Router } from "express";

import { NotFoundError } from "../common/errors";

const products = [
  { id: "p1", name: "Coffee", priceCents: 1500 },
  { id: "p2", name: "Tea", priceCents: 900 },
];

export const productsRouter = Router();

productsRouter.get("/api/v1/products", (_req, res) => {
  res.json({ data: products, error: null });
});

productsRouter.get("/api/v1/products/:id", (req, res) => {
  const product = products.find((item) => item.id === req.params.id);

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  res.json({ data: product, error: null });
});
```

Код `categories.ts`:

```ts
import { Router } from "express";

const categories = [
  { id: "c1", name: "Drinks" },
  { id: "c2", name: "Desserts" },
];

export const categoriesRouter = Router();

categoriesRouter.get("/api/v1/categories", (_req, res) => {
  res.json({ data: categories, error: null });
});
```

Почему так:

- этого достаточно для Day 2;
- через `products/:id` удобно проверить `NotFoundError`.

### 8. Сделай временный debug route для Boss Fight

Файл: например `apps/mercato-api/src/routes/debug.ts`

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

export const debugRouter = Router();

debugRouter.get("/api/v1/debug/errors/:type", (req, _res) => {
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
    default:
      throw new Error("Unexpected failure");
  }
});
```

Почему так:

- за один маршрут проверяешь все error cases;
- легко сравнить header, JSON и лог по одному `requestId`.

### 9. Напиши `docs/architecture/api-contract.md`

Минимальное содержимое:

````md
# API Contract

## Error Shape

All API errors return:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable message",
    "requestId": "uuid"
  }
}
```

## Status Codes

- 401: no valid identity
- 403: identity exists but access denied
- 404: resource not found
- 409: conflict
- 422: validation failed
- 500: unexpected server error

## Request ID

Every response includes `x-request-id`.
The same value must appear in logs.
````

Почему так:

- это короткая, но уже полезная архитектурная договоренность;
- дальше на нее будут опираться новые роуты.

## Как проверить

1. `pnpm type-check`
2. `pnpm --filter mercato-api dev`
3. Проверь руками:
   - у каждого ответа есть `x-request-id`;
   - `GET /api/v1/products/unknown` отдает `404`;
   - debug route отдает правильные `401/403/404/409/422/500`;
   - `requestId` в response совпадает с `requestId` в логах.

## Короткий чеклист

- [ ] `requestIdMiddleware` подключен до `requestLogger`
- [ ] `errorMiddleware` стоит последним
- [ ] все ошибки возвращают один JSON-формат
- [ ] `requestId` есть и в header, и в логах
- [ ] есть 3 stub routes
- [ ] написан `docs/architecture/api-contract.md`
