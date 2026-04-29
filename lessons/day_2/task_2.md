# Day 2 · Task 2

> Local Architecture Enhancement - not part of the canonical Day 2 Build Delta in `CURRICULUM.md` v3.
>
> Day 2 canonically requires the stub routes under `/api/v1`. This task keeps the same public URLs but centralizes the prefix in code because this repository already follows that architecture.

## Цель

Убрать hardcoded `/api/v1` из отдельных route-файлов и сделать версию API централизованным контрактом приложения.

После этой задачи должно быть понятно:

- почему `/api/v1` не хранится в `.env`;
- где живет API prefix;
- почему `productsRouter` и `categoriesRouter` должны описывать ресурс относительно mount point;
- как потом добавить `/api/v2`, не ломая `/api/v1`.

## Контекст

В `CURRICULUM.md` v3 Day 2 фиксирует публичные endpoints как `GET /api/v1/products`, `GET /api/v1/products/:id`, `GET /api/v1/categories`.

Для текущего repo мы дополнительно держим `/api/v1` в одном месте. В документации endpoint может называться `GET /api/v1/products`, но route-файлы не должны сами знать про `/api/v1`.

Плохо:

```ts
productsRouter.get("/api/v1/products", handler);
productsRouter.get("/api/v1/products/:id", handler);
```

Лучше:

```ts
app.use(`${API_V1_PREFIX}/products`, productsRouter);

productsRouter.get("/", listProducts);
productsRouter.get("/:id", getProductById);
```

## Почему не `.env`

`.env` нужен для deploy-time config:

- `PORT`;
- `DATABASE_URL`;
- `LOG_LEVEL`;
- secrets;
- external service URLs.

`/api/v1` — это публичный HTTP contract. Он не должен случайно отличаться между local, staging и production.

Если в production поменять env с `/api/v1` на `/api/v2`, старые клиенты внезапно сломаются. Поэтому версия API должна быть явной константой в коде и меняться через осознанное изменение routing layer.

## Целевое состояние

Публичные URL остаются такими:

- `GET /api/v1/products`;
- `GET /api/v1/products/:id`;
- `GET /api/v1/categories`.

Но внутри кода:

- `API_V1_PREFIX` определен один раз;
- `productsRouter` содержит только `/` и `/:id`;
- `categoriesRouter` содержит только `/`;
- `app.ts` монтирует routers через prefix.

## Шаги

### 1. Создай файл с API prefix

Файл: `apps/mercato-api/src/routes/api-prefix.ts`

Код:

```ts
export const API_V1_PREFIX = "/api/v1";
```

Почему так:

- prefix живет рядом с routing layer;
- это не runtime config;
- новые route groups смогут переиспользовать одну константу.

### 2. Упрости `productsRouter`

Файл: `apps/mercato-api/src/routes/products.ts`

Целевой смысл:

```ts
export const productsRouter = Router();

productsRouter.get("/", (_req, res) => {
  res.json({ data: products, error: null });
});

productsRouter.get("/:id", (req, res) => {
  const product = products.find((item) => item.id === req.params.id);

  if (!product) {
    throw new NotFoundError("Product not found");
  }

  res.json({ data: product, error: null });
});
```

Почему так:

- router отвечает за ресурс `products`;
- версия API задается уровнем выше;
- один и тот же router позже проще переиспользовать или заменить.

### 3. Упрости `categoriesRouter`

Файл: `apps/mercato-api/src/routes/categories.ts`

Целевой смысл:

```ts
export const categoriesRouter = Router();

categoriesRouter.get("/", (_req, res) => {
  res.json({ data: categories, error: null });
});
```

Почему так:

- route-файл больше не дублирует `/api/v1`;
- `categories` подключается так же, как `products`.

### 4. Смонтируй routers в `app.ts`

Файл: `apps/mercato-api/src/app.ts`

Целевой смысл:

```ts
import { API_V1_PREFIX } from "./routes/api-prefix";
import { categoriesRouter } from "./routes/categories";
import { healthRouter } from "./routes/health";
import { productsRouter } from "./routes/products";

// ...

app.use(healthRouter);
app.use(`${API_V1_PREFIX}/products`, productsRouter);
app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);

app.use(errorMiddleware);
```

Почему так:

- `/health` и `/ready` остаются вне `/api/v1`, потому что это operational endpoints;
- business API живет под `/api/v1`;
- error middleware остается последним.

### 5. Обнови архитектурную заметку API contract

Файл: `docs/architecture/api-contract.md`

Добавь короткий раздел:

```md
## API Version Prefix

Public business API routes are mounted under `/api/v1`.

The prefix is a code-level contract, not an environment variable.
Route files must define paths relative to their resource mount point.

Example:

- app-level mount: `/api/v1/products`
- products router paths: `/`, `/:id`
```

Почему так:

- следующий разработчик увидит правило не только в `CURRICULUM.md`;
- API contract объясняет не только error shape, но и URL shape.

## Как проверить

1. `pnpm type-check`
2. `pnpm --filter mercato-api dev`
3. Проверь:
   - `GET /health` работает;
   - `GET /ready` работает;
   - `GET /api/v1/products` возвращает список;
   - `GET /api/v1/products/p1` возвращает продукт;
   - `GET /api/v1/products/unknown` возвращает `404`;
   - `GET /api/v1/categories` возвращает список.

## Короткий чеклист

- [ ] `API_V1_PREFIX` определен один раз
- [ ] `/api/v1` не повторяется внутри `products.ts`
- [ ] `/api/v1` не повторяется внутри `categories.ts`
- [ ] `app.ts` монтирует business routers через prefix
- [ ] `/health` и `/ready` не попали под `/api/v1`
- [ ] `docs/architecture/api-contract.md` объясняет API prefix rule
