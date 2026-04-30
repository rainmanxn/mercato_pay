# Day 2 · Task 2.1

> Local Architecture Enhancement - not part of the canonical Day 2 Build Delta in `CURRICULUM.md` v3.
>
> Выполняй после базового Day 2 HTTP contract. Цель задачи — адаптировать текущий repo под feature-based структуру, не меняя публичный API.

## Цель

Перевести текущие business routes на feature-based архитектуру, чтобы проект сразу рос по сущностям, а не по техническим папкам.

Идея: все, что относится к `products`, должно жить рядом с `products`; все, что относится к `categories`, должно жить рядом с `categories`.

## Почему меняем архитектуру сейчас

Текущая структура с `src/routes/products.ts` и `src/routes/categories.ts` нормальна для первых часов проекта, но плохо масштабируется.

Проблема технической группировки:

```txt
src/
├── routes/
│   ├── products.ts
│   └── categories.ts
├── controllers/
├── services/
├── schemas/
└── repositories/
```

Когда функций станет больше, один feature будет разбросан по нескольким папкам. Чтобы понять `products`, придется прыгать между `routes/`, `controllers/`, `services/`, `schemas/`, `repositories/` и тестами.

Для Mercato Pay лучше feature-based grouping:

```txt
src/
└── modules/
    ├── products/
    │   ├── products.router.ts
    │   ├── products.controller.ts
    │   ├── products.types.ts
    │   └── products.service.ts
    └── categories/
        ├── categories.router.ts
        ├── categories.controller.ts
        ├── categories.types.ts
        └── categories.service.ts
```

Так один доменный кусок лежит в одном месте. Это ближе к тому, как позже будут выглядеть NestJS modules, но без преждевременного перехода на NestJS.

## Архитектурное правило

Для business API используем:

```txt
apps/mercato-api/src/modules/<feature>/
```

Для cross-cutting кода оставляем отдельные верхнеуровневые папки:

- `middleware/` — request id, request logger, error middleware;
- `common/` — базовые ошибки и общие примитивы;
- `config/` — env, logger;
- `runtime/` — process/runtime state;
- `health/` — operational endpoints `/health` и `/ready`.

`health` не кладем в `modules/`, потому что это не business feature. Это operational surface для инфраструктуры.

## Целевое дерево после задачи

```txt
apps/mercato-api/src/
├── app.ts
├── main.ts
├── common/
│   └── errors.ts
├── config/
│   ├── env.ts
│   └── logger.ts
├── health/
│   └── health.router.ts
├── middleware/
│   ├── error.middleware.ts
│   ├── request-id.middleware.ts
│   └── request-logger.ts
├── modules/
│   ├── categories/
│   │   ├── categories.controller.ts
│   │   └── categories.router.ts
│   └── products/
│       ├── products.controller.ts
│       └── products.router.ts
├── routes/
│   └── api-prefix.ts
├── runtime/
│   └── readiness.ts
└── types/
    └── express.d.ts
```

Примечание: на Day 2 можно не создавать `*.service.ts`, если бизнес-логики еще нет. Сервис появится, когда появится реальная логика или dependency injection. Пустой service ради структуры не нужен.

## Шаги

### 1. Перенеси health router

Текущий файл:

```txt
apps/mercato-api/src/routes/health.ts
```

Новый файл:

```txt
apps/mercato-api/src/health/health.router.ts
```

Почему так:

- `/health` и `/ready` не относятся к `/api/v1`;
- это operational endpoints;
- они не должны лежать рядом с business routes.

### 2. Создай products module

Создай папку:

```txt
apps/mercato-api/src/modules/products/
```

Раздели текущий `products.ts` на два файла:

```txt
products.types.ts
products.controller.ts
products.router.ts
```

Минимальная форма `products.types.ts`:

```ts
export type ProductByIdParams = {
  id: string;
};
```

Минимальная форма controller на Day 2:

```ts
import type { RequestHandler } from "express";

import { NotFoundError } from "../../common/errors";
import type { ProductByIdParams } from "./products.types";

const products = [
  { id: "p1", name: "Coffee", priceCents: 1500 },
  { id: "p2", name: "Tea", priceCents: 900 },
];

export const handleListProducts: RequestHandler = (_req, res) => {
  res.json({ data: products, error: null });
};

export const handleGetProductById: RequestHandler<ProductByIdParams> = (
  req,
  res,
) => {
  const product = products.find((item) => item.id === req.params.id);

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  res.json({ data: product, error: null });
};
```

Минимальная форма router:

```ts
import { Router } from "express";

import { handleGetProductById, handleListProducts } from "./products.controller";

export const productsRouter = Router();

productsRouter.get("/", handleListProducts);
productsRouter.get("/:id", handleGetProductById);
```

Почему так:

- router отвечает за HTTP details: path, req, res;
- controller отвечает за use-case level handler logic;
- feature-specific request types живут в `products.types.ts`, а не дублируются inline;
- позже между controller и data появится `products.service.ts`.

### 3. Создай categories module

Создай папку:

```txt
apps/mercato-api/src/modules/categories/
```

Раздели текущий `categories.ts` на:

```txt
categories.types.ts
categories.controller.ts
categories.router.ts
```

Минимальная форма `categories.types.ts`:

```ts
export type CategoryListItem = {
  id: string;
  name: string;
};
```

Минимальная форма controller:

```ts
import type { RequestHandler } from "express";

import type { CategoryListItem } from "./categories.types";

const categories: CategoryListItem[] = [
  { id: "c1", name: "Drinks" },
  { id: "c2", name: "Desserts" },
];

export const handleListCategories: RequestHandler = (_req, res) => {
  res.json({ data: categories, error: null });
};
```

Минимальная форма router:

```ts
import { Router } from "express";

import { handleListCategories } from "./categories.controller";

export const categoriesRouter = Router();

categoriesRouter.get("/", handleListCategories);
```

Почему так:

- `categories` получает ту же структуру, что и `products`;
- even simple list-only module keeps its feature-specific types next to itself;
- следующие уроки смогут добавлять schema/service/repository внутрь той же папки.

### 4. Оставь API prefix централизованным

Файл:

```txt
apps/mercato-api/src/routes/api-prefix.ts
```

Оставь:

```ts
export const API_V1_PREFIX = "/api/v1";
```

Почему `api-prefix.ts` пока может остаться в `routes/`:

- это routing-level constant, не feature;
- она не принадлежит `products` или `categories`;
- позже ее можно перенести в `http/` или `routing/`, если routing layer станет больше.

### 5. Обнови `app.ts`

`app.ts` должен импортировать routers из новых мест:

```ts
import { healthRouter } from "./health/health.router";
import { categoriesRouter } from "./modules/categories/categories.router";
import { productsRouter } from "./modules/products/products.router";
import { API_V1_PREFIX } from "./routes/api-prefix";
```

И монтировать так:

```ts
app.use(healthRouter);
app.use(`${API_V1_PREFIX}/products`, productsRouter);
app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);
app.use(errorMiddleware);
```

Почему так:

- `app.ts` остается composition root;
- module folders не знают про `/api/v1`;
- operational routes и business routes остаются разделены.

### 6. Удали старые route-файлы

После переноса больше не нужны:

```txt
apps/mercato-api/src/routes/products.ts
apps/mercato-api/src/routes/categories.ts
apps/mercato-api/src/routes/health.ts
```

Оставить можно только:

```txt
apps/mercato-api/src/routes/api-prefix.ts
```

## Обнови документы

Файл: `docs/architecture/api-contract.md`

Добавь раздел:

```md
## Module Structure

Business API code is grouped by feature under `src/modules/<feature>/`.

Route files define paths relative to their app-level mount point.
Controllers keep request handler logic close to the feature.
Services, schemas, repositories, and tests are added inside the same feature folder when needed.

Cross-cutting middleware, config, runtime state, and operational health endpoints stay outside `modules/`.
```

## Как проверить

1. `pnpm type-check`
2. `pnpm --filter mercato-api dev`
3. Проверь:
   - `GET /health`;
   - `GET /ready`;
   - `GET /api/v1/products`;
   - `GET /api/v1/products/p1`;
   - `GET /api/v1/products/unknown`;
   - `GET /api/v1/categories`.

## Короткий чеклист

- [ ] business code moved under `src/modules/`
- [ ] `products` code lives in `src/modules/products/`
- [ ] `categories` code lives in `src/modules/categories/`
- [ ] `health` code lives in `src/health/`
- [ ] old `src/routes/products.ts`, `src/routes/categories.ts`, `src/routes/health.ts` are gone
- [ ] `/api/v1` remains centralized through `API_V1_PREFIX`
- [ ] public URLs did not change
- [ ] `docs/architecture/api-contract.md` documents module structure
