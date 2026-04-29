# Day 2 · Task 4

> Day 2 Closeout - combines the canonical Boss Fight cleanup with local architecture checks from Task 2 and Task 2.1.
>
> Canonical Day 2 in `CURRICULUM.md` v3 ends at request IDs, centralized errors, stub routes, and `api-contract.md`. API prefix and `src/modules/<feature>/` checks are local repository enhancements.

## Цель

Закрыть Day 2 как production-like HTTP contract:

- проверить временный debug route из Task 3;
- убрать debug route из постоянного API;
- финализировать `docs/architecture/api-contract.md`;
- обновить `PROJECT_STATE.md`;
- пройти финальную проверку Day 2.

Task 3 добавляет временный endpoint, чтобы руками доказать, что error contract работает. Task 4 нужен, чтобы этот debug endpoint не остался публичной частью API.

## Почему debug route нужно убрать

Endpoint:

```txt
GET /api/v1/debug/errors/:type
```

полезен для Boss Fight, но опасен как постоянный публичный API:

- он специально выбрасывает ошибки;
- он не является business feature;
- он может запутать будущих разработчиков и клиентов;
- в production такие test/debug endpoints обычно удаляют или закрывают внутренним доступом.

На Day 2 проще и честнее: проверить, зафиксировать вывод, удалить.

## Шаги

### 1. Сначала проверь debug route

Перед удалением выполни проверки из Task 3.

Запусти API:

```bash
pnpm --filter mercato-api dev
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

Проверь, что один и тот же `requestId` есть:

- в response header `x-request-id`;
- в JSON body `error.requestId`;
- в request log.

### 2. Удали debug router из `app.ts`

Файл:

```txt
apps/mercato-api/src/app.ts
```

Удали import:

```ts
import { debugErrorsRouter } from "./debug/debug-errors.router";
```

Удали mount:

```ts
app.use(`${API_V1_PREFIX}/debug`, debugErrorsRouter);
```

Постоянный mount order должен остаться таким:

```ts
app.use(healthRouter);
app.use(`${API_V1_PREFIX}/products`, productsRouter);
app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);
app.use(errorMiddleware);
```

Почему так:

- `products` и `categories` остаются публичным business API;
- `/health` и `/ready` остаются operational endpoints;
- debug route больше не является частью runtime API;
- `errorMiddleware` остается последним.

### 3. Удали debug file

Удали файл:

```txt
apps/mercato-api/src/debug/debug-errors.router.ts
```

Если папка `src/debug/` стала пустой, удали и папку.

Почему так:

- временный код не должен оставаться "на всякий случай";
- если debug route понадобится снова, его можно восстановить из Task 3.

### 4. Финализируй `api-contract.md`

Файл:

```txt
docs/architecture/api-contract.md
```

Убедись, что документ содержит постоянные правила:

- error shape;
- status code decisions;
- request ID behavior;
- API version prefix rule;
- module structure rule.

Раздел про debug route должен быть не как постоянный endpoint, а как temporary verification note.

Целевой смысл:

```md
## Temporary Debug Route Policy

During Day 2, `GET /api/v1/debug/errors/:type` may be used temporarily to verify the error contract.

After verification, the route must be removed from `app.ts` and from runtime code.
It is not part of the permanent public API.
```

Почему так:

- документ фиксирует, что debug route был инструментом проверки;
- будущий разработчик не примет его за обязательный endpoint.

### 5. Обнови `PROJECT_STATE.md`

Файл:

```txt
PROJECT_STATE.md
```

Обнови snapshot проекта:

- active phase: Day 2 HTTP contract;
- built files: request ID middleware, error middleware, common errors, API prefix, feature-based modules;
- working features: `/health`, `/ready`, `/api/v1/products`, `/api/v1/products/:id`, `/api/v1/categories`, request ID header, unified error shape;
- known gaps: no DB yet, no test harness yet, data still in memory.

Почему так:

- `PROJECT_STATE.md` должен быть честным снимком текущего состояния;
- следующие уроки и агенты должны видеть новую module architecture.

## Финальная проверка

Запусти:

```bash
pnpm type-check
pnpm --filter mercato-api build
pnpm exec biome check apps/mercato-api/src docs/architecture/api-contract.md PROJECT_STATE.md
```

Затем руками проверь постоянные endpoints:

```bash
curl -i http://localhost:3000/health
curl -i http://localhost:3000/ready
curl -i http://localhost:3000/api/v1/products
curl -i http://localhost:3000/api/v1/products/p1
curl -i http://localhost:3000/api/v1/products/unknown
curl -i http://localhost:3000/api/v1/categories
```

Ожидаемо:

- `/health` возвращает `200`;
- `/ready` возвращает `200`, если stub checks проходят;
- product list возвращает `200`;
- existing product возвращает `200`;
- unknown product возвращает `404` в unified error shape;
- categories возвращает `200`;
- каждый response содержит `x-request-id`.

## Day 2 Done Criteria

- [ ] `requestIdMiddleware` подключен до `requestLogger`
- [ ] `errorMiddleware` стоит последним
- [ ] `/api/v1` задан через centralized prefix constant
- [ ] business routes живут в `src/modules/<feature>/`
- [ ] `/health` и `/ready` живут вне `src/modules/`
- [ ] temporary debug route проверен и удален
- [ ] `docs/architecture/api-contract.md` отражает постоянный HTTP contract
- [ ] `PROJECT_STATE.md` отражает Day 2 состояние
- [ ] `pnpm type-check` проходит
- [ ] `pnpm --filter mercato-api build` проходит

## Короткое объяснение для интервью

Day 2 закрепляет HTTP contract до роста API: каждый запрос получает request id, ошибки возвращаются в стабильной machine-readable форме, API version prefix централизован, а business code сгруппирован по feature modules. Debug route использовался только для проверки error middleware и не остался частью постоянного API.
