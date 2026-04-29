# PROJECT_STATE.md — Mercato Pay

Update this file when the repository state materially changes.

## Current status

- Project: Mercato Pay
- Active phase: Day 2 HTTP contract
- Branch: `main`
- Canonical roadmap: `CURRICULUM.md`
- Active app: `apps/mercato-api`
- Planned apps: `apps/mercato-web`, `packages/shared`

## Built files

```txt
apps/mercato-api/src/app.ts
apps/mercato-api/src/main.ts
apps/mercato-api/src/config/env.ts
apps/mercato-api/src/config/logger.ts
apps/mercato-api/src/middleware/request-id.middleware.ts
apps/mercato-api/src/middleware/request-logger.ts
apps/mercato-api/src/middleware/error.middleware.ts
apps/mercato-api/src/common/errors.ts
apps/mercato-api/src/routes/api-prefix.ts
apps/mercato-api/src/health/health.router.ts
apps/mercato-api/src/runtime/readiness.ts
apps/mercato-api/src/modules/products/products.router.ts
apps/mercato-api/src/modules/products/products.controller.ts
apps/mercato-api/src/modules/categories/categories.router.ts
apps/mercato-api/src/modules/categories/categories.controller.ts
```

## Working features

- `GET /health` returns `200` with service heartbeat data
- `GET /ready` returns `200` while stub readiness checks pass
- `GET /api/v1/products` returns in-memory product list
- `GET /api/v1/products/:id` returns product by id or unified `404` error shape
- `GET /api/v1/categories` returns in-memory category list
- `x-request-id` is attached to responses and propagated to logs/error payloads
- Unified API error shape is enforced by `errorMiddleware`
- Public business routes are mounted via centralized `API_V1_PREFIX`
- Business API code is organized by feature under `src/modules/<feature>/`

## Known gaps

- No database integration yet (in-memory data only)
- No test harness yet (Vitest/Testing Library not wired)
- No authentication/authorization module yet
- No web app runtime yet (`apps/mercato-web` planned)

## Current commands

```bash
pnpm dev
pnpm build
pnpm type-check
pnpm lint
pnpm lint:fix
pnpm format
pnpm --filter mercato-api dev
pnpm --filter mercato-api build
pnpm --filter mercato-api type-check
pnpm --filter mercato-api start
```
