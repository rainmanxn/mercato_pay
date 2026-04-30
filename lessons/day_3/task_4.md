# Day 3 · Task 4

## Цель

Заменить in-memory `products` и `categories` на реальные Prisma queries.

После этой задачи:

- `GET /api/v1/products` читает продукты из PostgreSQL;
- `GET /api/v1/products/:id` читает один продукт из PostgreSQL;
- `GET /api/v1/categories` читает категории из PostgreSQL;
- response shape остается совместимым с Day 2;
- feature-based структура сохраняется.

## Архитектурное правило

DB access не должен жить прямо в router.

Используем такую структуру:

```txt
apps/mercato-api/src/
├── db/
│   ├── prisma-client.ts
│   └── prisma.ts
└── modules/
    ├── products/
    │   ├── products.controller.ts
    │   ├── products.router.ts
    │   ├── products.types.ts
    │   └── products.service.ts
    └── categories/
        ├── categories.controller.ts
        ├── categories.router.ts
        ├── categories.types.ts
        └── categories.service.ts
```

Почему теперь service нужен:

- появилась реальная зависимость от БД;
- controller должен оставаться тонким;
- позже service будет легче тестировать и расширять.

## Шаги

### 1. Создай Prisma 7 client factory и singleton

Файл:

```txt
apps/mercato-api/src/db/prisma-client.ts
```

Код:

```ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export function createPrismaClient(databaseUrl: string): PrismaClient {
  const adapter = new PrismaPg({ connectionString: databaseUrl });

  return new PrismaClient({ adapter });
}
```

Файл:

```txt
apps/mercato-api/src/db/prisma.ts
```

Код:

```ts
import { env } from "../config/env";
import { createPrismaClient } from "./prisma-client";

export const prisma = createPrismaClient(env.DATABASE_URL);
```

Почему так:

- Prisma 7 for PostgreSQL in this repo uses adapter-based initialization;
- adapter wiring живет в одном месте и переиспользуется в runtime и seed;
- один PrismaClient на процесс;
- позже shutdown сможет закрывать `prisma.$disconnect()`.

### 2. Создай products service

Файл:

```txt
apps/mercato-api/src/modules/products/products.service.ts
```

Скелет:

```ts
import { NotFoundError } from "../../common/errors";
import { prisma } from "../../db/prisma";

export async function listProducts() {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  return product;
}
```

Почему так:

- service знает про Prisma;
- router/controller не знают деталей query;
- `NotFoundError` остается application-level ошибкой.

### 3. Обнови products controller/router

Файл:

```txt
apps/mercato-api/src/modules/products/products.controller.ts
```

Смысл:

```ts
import type { RequestHandler } from "express";

import { getProductById, listProducts } from "./products.service";
import type { ProductByIdParams } from "./products.types";

export const handleListProducts: RequestHandler = async (
  _req,
  res,
): Promise<void> => {
  res.json({ data: await listProducts(), error: null });
};

export const handleGetProductById: RequestHandler<ProductByIdParams> = async (
  req,
  res,
): Promise<void> => {
  res.json({ data: await getProductById(req.params.id), error: null });
};
```

Файл:

```txt
apps/mercato-api/src/modules/products/products.router.ts
```

Смысл:

```ts
productsRouter.get("/", handleListProducts);
productsRouter.get("/:id", handleGetProductById);
```

Express v5 сам передаст async ошибки в `errorMiddleware`.

Дополнительно создай `products.types.ts`:

```ts
export type ProductByIdParams = {
  id: string;
};
```

Почему так:

- feature-specific request types живут рядом с feature;
- controller получает готовый тип, а не повторяет `{ id: string }` inline;
- later the type can be inferred from a Zod params schema instead of being hand-written.

### 4. Создай categories service

Файл:

```txt
apps/mercato-api/src/modules/categories/categories.service.ts
```

Скелет:

```ts
import { prisma } from "../../db/prisma";

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
  });
}
```

Обнови controller/router аналогично products: `RequestHandler` in controller, feature types in `categories.types.ts`, router without inline request typing.

### 5. Добавь Prisma disconnect в graceful shutdown

Файл:

```txt
apps/mercato-api/src/main.ts
```

Добавь import:

```ts
import { prisma } from "./db/prisma";
```

В `cleanupDependencies()` добавь:

```ts
await prisma.$disconnect();
```

Почему так:

- DB connection pool должен закрываться при shutdown;
- это продолжает Day 1 graceful shutdown model.

## Как проверить

```bash
docker compose up -d
pnpm --filter mercato-api exec prisma db seed
pnpm type-check
pnpm --filter mercato-api build
pnpm --filter mercato-api dev
```

Проверь:

```bash
curl -i http://localhost:3000/api/v1/products
curl -i http://localhost:3000/api/v1/products/<real-product-id>
curl -i http://localhost:3000/api/v1/products/unknown
curl -i http://localhost:3000/api/v1/categories
```

Ожидаемо:

- products приходят из PostgreSQL;
- unknown product возвращает unified `404`;
- response содержит `x-request-id`;
- server shutdown закрывает HTTP server и Prisma connection.

## Короткий чеклист

- [ ] создан `src/db/prisma.ts`
- [ ] products service читает из Prisma
- [ ] categories service читает из Prisma
- [ ] in-memory arrays удалены из controllers
- [ ] unknown product возвращает `NotFoundError`
- [ ] Prisma disconnect встроен в graceful shutdown
- [ ] public URLs не изменились
