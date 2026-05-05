# Day 5 · Task 1

## Цель

Перевести write-side Day 5 на class-based services и ручной dependency injection, не дожидаясь NestJS.

После этой задачи в проекте должны появиться или измениться:

- `apps/mercato-api/src/modules/products/products.service.ts` как `class ProductsService`;
- `apps/mercato-api/src/modules/auth/auth.service.ts` как временный class-based auth stub;
- ручной wiring зависимостей в `apps/mercato-api/src/app.ts`;
- контроллеры и роуты, которые работают с экземплярами сервисов, а не с free functions;
- понятная база под Day 6, где auth уже станет настоящим, а не временным.

## Что уже есть в репозитории

Прежде чем начинать, открой файл `apps/mercato-api/src/modules/products/products.service.ts`.

Там сейчас две **функции** (не классы):

```ts
export async function listProducts(query) { ... }
export async function getProductById(id) { ... }
```

Оба метода делают `import { prisma } from '../../db/prisma'` — то есть напрямую берут глобальный singleton базы данных.

Задача этого шага: переписать их в **класс**, который получает `prisma` снаружи через конструктор.

---

## Почему Day 5 начинается именно с этого

До Day 4 products read-side◊ еще можно было держать на function-based сервисах, потому что логика была mostly read-only и зависимостей мало.

Day 5 меняет характер системы:

- появляются write endpoints;
- нужен ownership check;
- нужен auth stub;
- нужно разделять orchestration, validation и DB access;
- важна подготовка к Day 15, где NestJS автоматизирует DI, но не меняет саму идею.

Если пропустить этот шаг и сразу писать `POST` / `PATCH` / `DELETE`, код быстро скатится в:

- `import { prisma }` прямо внутри каждого handler;
- дублирование ownership logic в нескольких местах;
- неявные зависимости между controller, auth и DB;
- болезненный рефактор перед NestJS migration.

## Что именно нужно сделать

### 1. Преврати `products.service.ts` в класс

Файл:

```txt
apps/mercato-api/src/modules/products/products.service.ts
```

Сейчас там экспортируются функции `listProducts()` и `getProductById()`.

Нужно прийти к паттерну:

```ts
import type { PrismaClient } from '@prisma/client';

export class ProductsService {
  constructor(private readonly db: PrismaClient) {}

  async listProducts(query: ProductListQuery): Promise<ProductsListResponse> {
    // ...
  }

  async getProductById(id: string): Promise<PublicProductRecord> {
    // ...
  }
}
```

Почему это важно:

- зависимость от БД становится явной;
- service можно создавать в `app.ts`, тесте или отдельном setup;
- логика перестает зависеть от глобального singleton import;
- это почти тот же mental model, который позже будет в NestJS providers.

### 2. Добавь временный `AuthService` stub

Новый файл:

```txt
apps/mercato-api/src/modules/auth/auth.service.ts
```

На Day 5 полноценного JWT еще нет. Он появится на Day 6.

Но write endpoints уже требуют seller identity.

Поэтому нужен честный временный адаптер. Практичный вариант для текущего repo:

```ts
export class AuthService {
  constructor(private readonly db: PrismaClient) {}

  async requireSellerById(sellerId: string): Promise<SellerContext> {
    const seller = await this.db.user.findUnique({
      where: { id: sellerId },
      select: { id: true, role: true },
    });

    if (!seller || seller.role !== 'SELLER') {
      throw new UnauthorizedError('Seller not found');
    }

    return { sellerId: seller.id };
  }
}
```

> `UnauthorizedError` — добавь в `apps/mercato-api/src/common/errors.ts` рядом с `NotFoundError`, если его ещё нет. На Day 5 он может просто возвращать HTTP 401.

**Что такое `SellerContext`?** — Это тип, который нужно создать. Минимальный вариант:

```ts
// В products.types.ts или auth.types.ts
export type SellerContext = {
  sellerId: string;
};
```

Он служит как "паспорт" продавца внутри write-side: сервис знает, от чьего имени происходит операция, не читая это из HTTP body.

### 3. Зафиксируй, откуда Day 5 берет identity

Поскольку JWT еще нет, нужен временный transport-level contract.

Для урока разумно выбрать один из двух вариантов:

1. `x-seller-id` header с UUID seller.
2. Жестко зашитый demo seller из seed data.

Лучше выбрать `x-seller-id`, потому что так легче тестировать ownership cases.

Это нужно обязательно пометить как временное решение:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

Почему так:

- curriculum требует `AuthService` stub, но не диктует transport contract;
- временная identity-подстановка нужна только чтобы честно пройти Day 5 до real auth на Day 6.

### 4. Создай manual wiring в `app.ts`

Файл:

```txt
apps/mercato-api/src/app.ts
```

Смысл:

```ts
const productsService = new ProductsService(prisma);
const authService = new AuthService(prisma);
```

Дальше эти экземпляры нужно передать туда, где они реально используются:

- в products seller-write router;
- либо через factory function router;
- либо через controller factory.

Пример направления:

```ts
app.use(
  `${API_V1_PREFIX}/seller/products`,
  createSellerProductsRouter({ productsService, authService }),
);
```

**Что такое factory router?** — Это функция, которая принимает сервисы и возвращает Express Router. Пример скелета:

```ts
// apps/mercato-api/src/modules/products/seller.products.router.ts

import { Router } from 'express';
import type { ProductsService } from './products.service';
import type { AuthService } from '../auth/auth.service';

type Deps = {
  productsService: ProductsService;
  authService: AuthService;
};

export function createSellerProductsRouter(deps: Deps) {
  const router = Router();
  // router.post('/', handler) — здесь будут handlers из Task 4-6
  return router;
}
```

Почему factory router здесь удобнее:

- не нужен hidden singleton state;
- в тестах можно подменять зависимости;
- структура похожа на будущий NestJS module assembly.

### 5. Убери прямую зависимость сервисов от глобального `prisma`

Если в коде останется:

```ts
import { prisma } from '../../db/prisma';
```

то DI по сути не случился.

Цель задачи не просто “завернуть функции в class”, а реально вынести зависимость наружу.

## Как проверить

После рефактора должны выполняться такие утверждения:

- `ProductsService` создается через `new ProductsService(prisma)`;
- `AuthService` создается отдельно и тоже получает `prisma` извне;
- controller/route code больше не импортирует `prisma` напрямую;
- read endpoints Day 4 продолжают работать, поведение не сломано;
- write-side получил место, куда можно добавлять ownership, audit и soft delete.

## Почему это полезно для собеседования

Day 5 — первая точка, где можно внятно сказать:

- “Я понимаю dependency injection не как decorator magic, а как передачу зависимости снаружи”;
- “NestJS container для меня не магия, а automation над тем, что я уже делал руками”;
- “Я умею отделять transport layer от service layer и data access”.

## Короткий чеклист

- [ ] `products.service.ts` стал class-based
- [ ] создан `AuthService` stub
- [ ] `app.ts` вручную создает экземпляры сервисов
- [ ] исчезли прямые `prisma` imports из write/read handlers, где сервис уже инжектируется
- [ ] выбран и задокументирован временный способ получить seller identity до Day 6

---

## Подсказка: полная реализация

Ниже — рабочий код всех файлов для Task 1. Сначала разберись сам, потом сверяйся.

### `apps/mercato-api/src/modules/products/products.service.ts`

```ts
import type { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../../common/errors';
import { buildNextCursor, parseCatalogCursor } from './products.cursor';
import { mapProductToPublicRecord } from './products.mapper';
import { buildProductsOrderBy, buildProductsWhere } from './products.query';
import { productPublicSelect } from './products.select';
import type { ProductListQuery, ProductsListResponse, PublicProductRecord } from './products.types';

export class ProductsService {
  constructor(private readonly db: PrismaClient) {}

  async listProducts(query: ProductListQuery): Promise<ProductsListResponse> {
    const cursorPayload = parseCatalogCursor(query);
    const where = buildProductsWhere(query, cursorPayload);
    const total = query.cursor === undefined
      ? await this.db.product.count({ where })
      : undefined;
    const orderBy = buildProductsOrderBy(query);
    const rows = await this.db.product.findMany({
      where,
      orderBy,
      take: query.limit + 1,
      select: productPublicSelect,
    });
    const hasNextPage = rows.length > query.limit;
    const pageRows = hasNextPage ? rows.slice(0, query.limit) : rows;
    const lastItem = pageRows.at(-1);
    return {
      data: pageRows.map(mapProductToPublicRecord),
      nextCursor: hasNextPage && lastItem ? buildNextCursor(lastItem, query) : undefined,
      ...(total !== undefined ? { total } : {}),
    };
  }

  async getProductById(id: string): Promise<PublicProductRecord> {
    const product = await this.db.product.findUnique({
      where: { id },
      select: productPublicSelect,
    });
    if (!product) throw new NotFoundError('Product not found');
    return mapProductToPublicRecord(product);
  }
}
```

> После Task 3 `getProductById` нужно обновить — добавить `deletedAt: null` в where. Это показано в Подсказке к Task 3.

### `apps/mercato-api/src/modules/auth/auth.types.ts` (новый файл)

```ts
export type SellerContext = {
  sellerId: string;
};
```

### `apps/mercato-api/src/modules/auth/auth.service.ts` (новый файл)

```ts
import type { PrismaClient } from '@prisma/client';
import { UnauthorizedError } from '../../common/errors';
import type { SellerContext } from './auth.types';

export class AuthService {
  constructor(private readonly db: PrismaClient) {}

  async requireSellerById(sellerId: string): Promise<SellerContext> {
    const seller = await this.db.seller.findUnique({
      where: { id: sellerId },
      select: { id: true },
    });
    if (!seller) throw new UnauthorizedError('Seller not found');
    return { sellerId: seller.id };
  }
}
```

### `apps/mercato-api/src/modules/products/products.controller.ts` (обновить)

Контроллер становится factory function, которая принимает сервис:

```ts
import type { RequestHandler } from 'express';
import { setCatalogCacheHeaders } from '../../common/http-cache';
import { buildProductEtag, buildProductsListEtag, isEtagMatch } from './products.http';
import type { ProductsService } from './products.service';
import type { ProductByIdParams, ProductListQuery } from './products.types';

export function createProductsControllers(productsService: ProductsService) {
  const handleListProducts: RequestHandler = async (req, res): Promise<void> => {
    const query = res.locals.validated.query as ProductListQuery;
    const productsList = await productsService.listProducts(query);
    setCatalogCacheHeaders(res);
    const etag = buildProductsListEtag({ query, data: productsList.data, nextCursor: productsList.nextCursor });
    res.setHeader('ETag', etag);
    if (isEtagMatch(req.headers['if-none-match'], etag)) { res.status(304).end(); return; }
    res.json({ apiVersion: 'v1', ...productsList, error: null, requestId: res.locals.requestId });
  };

  const handleGetProductById: RequestHandler<ProductByIdParams> = async (req, res): Promise<void> => {
    const { id } = res.locals.validated.params as ProductByIdParams;
    const product = await productsService.getProductById(id);
    setCatalogCacheHeaders(res);
    const etag = buildProductEtag(product);
    res.setHeader('ETag', etag);
    if (isEtagMatch(req.headers['if-none-match'], etag)) { res.status(304).end(); return; }
    res.json({ apiVersion: 'v1', data: product, error: null, requestId: res.locals.requestId });
  };

  return { handleListProducts, handleGetProductById };
}
```

### `apps/mercato-api/src/modules/products/products.router.ts` (обновить)

```ts
import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { createProductsControllers } from './products.controller';
import { productByIdParamsSchema, productListQuerySchema } from './products.schemas';
import type { ProductsService } from './products.service';

export function createProductsRouter(productsService: ProductsService): Router {
  const router = Router();
  const { handleListProducts, handleGetProductById } = createProductsControllers(productsService);
  router.get('/', validate({ query: productListQuerySchema }), handleListProducts);
  router.get('/:id', validate({ params: productByIdParamsSchema }), handleGetProductById);
  return router;
}
```

### `apps/mercato-api/src/modules/products/seller.products.router.ts` (новый файл — скелет)

```ts
import { Router } from 'express';
import type { RequestHandler } from 'express';
import { UnauthorizedError } from '../../common/errors';
import type { AuthService } from '../auth/auth.service';
import type { SellerContext } from '../auth/auth.types';
import type { ProductsService } from './products.service';

type Deps = {
  productsService: ProductsService;
  authService: AuthService;
};

// Расширяем тип res.locals чтобы TypeScript знал о sellerContext
declare module 'express-serve-static-core' {
  interface Locals {
    sellerContext: SellerContext;
  }
}

function requireSeller(authService: AuthService): RequestHandler {
  return async (req, res, next) => {
    try {
      const sellerId = req.headers['x-seller-id'];
      if (typeof sellerId !== 'string' || !sellerId) {
        return next(new UnauthorizedError('x-seller-id header required'));
      }
      res.locals.sellerContext = await authService.requireSellerById(sellerId);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function createSellerProductsRouter(deps: Deps): Router {
  const router = Router();
  router.use(requireSeller(deps.authService));
  // Handlers добавляются в Tasks 4–6
  return router;
}
```

### `apps/mercato-api/src/app.ts` (обновить)

```ts
import express, { type Express } from 'express';
import { prisma } from './db/prisma';
import { healthRouter } from './health/health.router';
import { errorMiddleware } from './middleware/error.middleware';
import { notFoundMiddleware } from './middleware/not-found.middleware';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { requestLogger } from './middleware/request-logger';
import { AuthService } from './modules/auth/auth.service';
import { categoriesRouter } from './modules/categories/categories.router';
import { createProductsRouter } from './modules/products/products.router';
import { ProductsService } from './modules/products/products.service';
import { createSellerProductsRouter } from './modules/products/seller.products.router';
import { API_V1_PREFIX } from './routes/api-prefix';

export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: '256kb' }));
  app.use(requestIdMiddleware);
  app.use(requestLogger);

  // Создать сервисы вручную (DI без фреймворка)
  const productsService = new ProductsService(prisma);
  const authService = new AuthService(prisma);

  app.use(healthRouter);
  app.use(`${API_V1_PREFIX}/products`, createProductsRouter(productsService));
  app.use(`${API_V1_PREFIX}/seller/products`, createSellerProductsRouter({ productsService, authService }));
  app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
```
