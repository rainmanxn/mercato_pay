# PROJECT_STATE.md — Mercato Pay

Update this file when the repository state materially changes.

## Current status

- Project: Mercato Pay
- Active phase: Day 4 — Catalog Read API (production hardening applied)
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
apps/mercato-api/src/db/prisma.ts
apps/mercato-api/src/db/prisma-client.ts
apps/mercato-api/src/db/seed.ts
apps/mercato-api/src/middleware/request-id.middleware.ts
apps/mercato-api/src/middleware/request-logger.ts
apps/mercato-api/src/middleware/error.middleware.ts
apps/mercato-api/src/middleware/validate.middleware.ts
apps/mercato-api/src/middleware/not-found.middleware.ts
apps/mercato-api/src/common/errors.ts
apps/mercato-api/src/routes/api-prefix.ts
apps/mercato-api/src/health/health.router.ts
apps/mercato-api/src/runtime/readiness.ts
apps/mercato-api/src/types/express.d.ts
apps/mercato-api/src/modules/products/products.router.ts
apps/mercato-api/src/modules/products/products.controller.ts
apps/mercato-api/src/modules/products/products.service.ts
apps/mercato-api/src/modules/products/products.schemas.ts
apps/mercato-api/src/modules/products/products.types.ts
apps/mercato-api/src/modules/products/products.select.ts
apps/mercato-api/src/modules/products/products.mapper.ts
apps/mercato-api/src/modules/products/products.query.ts
apps/mercato-api/src/modules/products/products.cursor.ts
apps/mercato-api/src/modules/categories/categories.router.ts
apps/mercato-api/src/modules/categories/categories.controller.ts
apps/mercato-api/src/modules/categories/categories.service.ts
apps/mercato-api/src/modules/categories/categories.types.ts
```

## Working features

- `GET /health` returns `200` with service uptime
- `GET /ready` returns `200`/`503` with real PostgreSQL ping + Redis stub
- `GET /api/v1/products` — cursor pagination, filters (category, seller, price, search), sorting (createdAt/price/name asc/desc), total count on first page
- `GET /api/v1/products/:id` — product by UUID, with category and seller nested
- `GET /api/v1/categories` — all categories sorted by name
- Unknown routes return `404` JSON (not HTML)
- `x-request-id` validated as UUID, attached to responses and propagated to logs/error payloads
- Unified API error shape enforced by `errorMiddleware`; AppErrors logged at warn/error level
- All responses use consistent envelope: `{ apiVersion, data, error, requestId }`
- JSON body limited to 256 KB
- Zod validation on all query strings and route params; controllers read only from `res.locals.validated`
- Public API responses use explicit select + mapper; no internal FK fields exposed

## Database

- PostgreSQL via Prisma 7 + `@prisma/adapter-pg`
- Schema: `User`, `Seller`, `Category`, `Product`
- Indexes: `sellerId`, `categoryId`, `(createdAt, id)`, `(priceCents, createdAt, id)`, `(name, createdAt, id)`
- Seed: `pnpm --filter mercato-api db:seed`
- Pending migration for new composite indexes: run `pnpm --filter mercato-api db:migrate`

## Known gaps

- No test harness yet (Vitest not wired)
- No authentication/authorization module yet
- No Redis integration yet (health check is a stub)
- No web app runtime yet (`apps/mercato-web` planned)
- No caching layer yet (Cache-Control / ETag — Day 4 task 5)

## Current commands

```bash
# Root workspace
pnpm dev
pnpm build
pnpm type-check
pnpm lint
pnpm lint:fix
pnpm format

# API only
pnpm --filter mercato-api dev
pnpm --filter mercato-api build
pnpm --filter mercato-api type-check
pnpm --filter mercato-api start
pnpm --filter mercato-api lint:fix
pnpm --filter mercato-api db:seed
pnpm --filter mercato-api db:migrate
pnpm --filter mercato-api db:migrate:deploy
pnpm --filter mercato-api db:generate
```
