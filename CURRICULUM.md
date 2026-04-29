# 60-Day Senior Fullstack Offer Sprint
# Node.js · NestJS · PostgreSQL · Redis · BullMQ · Docker · GitHub Actions · Next.js · Stripe · AI SDK · pgvector
# Version 2.0 — April 2026 | 60 Days | Two Portfolio Projects | Offer-Oriented Edition

---

## Canonical Authority and Conflict Resolution

This file is the **primary source of truth** for the program.

When any other file, template, skill, prompt, or legacy instruction conflicts with this curriculum, follow **this file** for all of the following:

- total program length and day numbering;
- week structure and sequence;
- project continuity and what has been built so far;
- exact day title;
- Main Quest;
- Build Delta;
- Boss Fight;
- Loot Unlocked;
- Checkpoint;
- canonical file paths and naming used by the build delta.

### Conflict Resolution Rules

1. **Program length is 60 days.**  
   If any legacy template says 56 days, 8 weeks only, or shows `Day N of 56`, treat that as outdated. Use **60 days**.

2. **Build Delta is a contract.**  
   The lesson for a given day must implement the exact Build Delta from this file. Do not invent or omit deliverables because another prompt, template, or skill suggests something else.

3. **Project continuity comes from this file.**  
   When older examples in tools or prompts show stale paths, stale milestones, or stale project structure, prefer the current paths and sequence in this curriculum.

4. **Lesson structure may be richer than the minimum below, but never thinner.**  
   Extra sections are allowed when helpful. Missing required sections are not.

5. **Cheat Sheet ordering rule:**  
   The **Cheat Sheet is the last core lesson section**.  
   A `Sources Used` section may appear **after** the Cheat Sheet and does not violate this rule.

6. **Through-line project rule:**  
   Days 1–43 build **Mercato Pay Pro**.  
   Days 44–52 build **AI Invoice SaaS**.  
   Days 53–60 are for deployment, portfolio packaging, interview activation, and job search deliverables defined later in this file.

If there is any ambiguity while generating a lesson, assume the generator must preserve the spirit of this curriculum and resolve conflicts in favor of:
**current day accuracy → project continuity → production realism → interview usefulness**.


## Who This Is For

A strong frontend engineer (React / TypeScript, 5–10 years) who wants to:

- make a credible transition into senior fullstack engineering;
- land senior fullstack roles in Europe or the USA;
- pass backend-heavy interviews covering NestJS, PostgreSQL, Redis, auth, payments, system design, and modern AI integration;
- ship **two portfolio projects** with live URLs, architecture stories, and interview-ready trade-offs.

Your biggest advantage is not "I know some frontend." Your advantage is that you already know product thinking, TypeScript, React, delivery, and developer ergonomics. This sprint extends that strength into backend systems.

---

## Market Reality (April 2026)

The most marketable fullstack bundle for a senior frontend engineer transitioning into backend-heavy roles:

- TypeScript in strict mode — non-negotiable everywhere
- Node.js + NestJS — dominant TS backend framework
- PostgreSQL — preferred relational DB at product companies
- Redis + BullMQ — required for any serious backend
- Docker + CI/CD — minimum DevOps literacy
- Next.js App Router — expected React meta-framework
- Stripe / billing / webhooks — real money experience
- Solid testing + system design — senior interview gate
- AI integration (not model training) — market differentiator in 2026

---

## Two Portfolio Projects: What You Will Ship

### Project 1 — Mercato Pay Pro (Days 1–43)

A production-like marketplace + payments platform demonstrating:

- buyer / seller / admin roles with RBAC
- product catalog with filtering, pagination, and full-text search
- cart → checkout → order lifecycle
- idempotent payment orchestration with Stripe
- signed webhook handling with HMAC verification
- refresh token rotation and session hardening
- record-level authorization
- Redis caching with invalidation strategy
- BullMQ background jobs and retries
- PostgreSQL schema design, indexing, and query tuning
- OpenTelemetry observability, CI/CD, Docker, and deployment
- Next.js 15 App Router frontend shell for end-to-end demo

### Project 2 — AI Invoice SaaS (Days 44–52)

A fast-shipped AI-powered SaaS demonstrating:

- invoice upload and AI extraction into structured fields
- editable human-in-the-loop workflow
- Stripe subscriptions with webhook handling
- semantic invoice search with pgvector
- modern App Router UI with shadcn/ui
- fast product thinking and shipping speed

---

## Tech Stack Reference

### Project 1 — Mercato Pay Pro

| Layer | Technology |
|---|---|
| Runtime | Node.js 24 LTS |
| Language | TypeScript 5.x strict |
| API Framework | NestJS v10 |
| ORM | Prisma 5 |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Queue | BullMQ 5 |
| Auth | JWT access + refresh rotation |
| Validation | class-validator / class-transformer + Zod where useful |
| Logging | pino + pino-http |
| Observability | OpenTelemetry basic |
| Payments | Stripe + simulated provider layer |
| Frontend | Next.js 15 App Router |
| Deployment | Railway / Fly / Render + Vercel |

### Project 2 — AI Invoice SaaS

| Layer | Technology |
|---|---|
| Framework | Next.js 15 App Router |
| Auth | Better Auth |
| ORM | Drizzle ORM |
| Database | PostgreSQL (Neon / Supabase) |
| AI | Vercel AI SDK + Claude / OpenAI |
| Payments | Stripe Checkout + Webhooks |
| Search | pgvector |
| UI | shadcn/ui + Tailwind |
| Deployment | Vercel |

---

## Knowledge Retention System

### Obsidian Vault Setup

```
fullstack-offer-sprint/
├── 00-daily/
├── 01-concepts/
├── 02-mercato-pay/
├── 03-invoice-saas/
├── 04-system-design/
├── 05-interview-qs/
└── 06-anki-source/
```

### Anki Protocol

- target: 3–5 cards per day
- create cards only from your own notes — not from tutorials
- cards must be interviewable concepts, not definitions
- Sunday review: max 45–60 minutes

---

## Build-in-Public Protocol

Every Sunday, publish one update:

- what you built
- what broke and how you fixed it
- what you learned that surprised you
- one screenshot or architecture image
- one repo link
- one concrete metric if possible

---

## Portfolio Deployment Timeline

| Milestone | Target | What Must Be Live |
|---|---|---|
| Mercato API skeleton | End of Day 7 | `/health`, `/ready`, products read API |
| Mercato auth + checkout core | End of Day 21 | NestJS API deployed |
| Mercato production-grade backend | End of Day 35 | caching, jobs, payments, tracing |
| Mercato full demo | End of Day 43 | web + api + loom + README |
| AI Invoice SaaS | End of Day 52 | live demo + README + Loom |
| Portfolio + applications | Day 60 | site + CV + LinkedIn + applications |

---

## Non-Negotiable Rules

1. No tutorial-hell loops. If you watched 30 minutes without coding, stop and build.
2. No Copilot/Cursor autocomplete for Days 1–21 on new backend concepts.
3. Commit every day.
4. If a day slips, cut theory — never cut build.
5. Sleep 8 hours.
6. Sunday = review + public update.
7. Every build delta must end in a working artifact.
8. Prefer deployable progress over local perfection.
9. No new side technologies outside this plan.
10. The goal is not "I understand the idea." The goal is "I can ship and explain it."

---

## API Versioning Rule

All Mercato Pay API routes under `/api/v1` must use centralized prefix constants in code.

Endpoint names in the curriculum remain written as public contracts, for example `GET /api/v1/products`, but implementations must not hardcode `/api/v1` inside individual route handlers. The API version prefix must be defined once and mounted centrally, for example:

```ts
export const API_V1_PREFIX = "/api/v1";
```

Routers should describe resources relative to their mount point:

```ts
app.use(`${API_V1_PREFIX}/products`, productsRouter);

productsRouter.get("/", listProducts);
productsRouter.get("/:id", getProductById);
```

When API v2 is introduced, it should be added alongside v1 rather than replacing v1 globally:

```ts
app.use("/api/v1/products", productsV1Router);
app.use("/api/v2/products", productsV2Router);
```

This keeps API versioning as an explicit code-level contract, not an environment variable. `.env` is for deploy-time configuration; API version prefixes are part of the public HTTP contract.

---

## API Module Structure Rule

Mercato Pay API must use feature-based module folders for domain code.

Do not grow the backend by grouping business routes into broad technical folders such as `routes/products.ts`, `routes/categories.ts`, `controllers/`, or `services/` at the top level. Group business code by domain entity or bounded feature instead:

```txt
apps/mercato-api/src/
├── app.ts
├── main.ts
├── config/
├── middleware/
├── runtime/
├── common/
├── health/
│   └── health.router.ts
└── modules/
    ├── products/
    │   ├── products.router.ts
    │   ├── products.controller.ts
    │   └── products.service.ts
    └── categories/
        ├── categories.router.ts
        ├── categories.controller.ts
        └── categories.service.ts
```

Rules:

- `app.ts` is the composition root: it mounts routers and wires dependencies.
- `main.ts` owns process lifecycle only: server start, shutdown, signals.
- `middleware/` is for cross-cutting HTTP middleware shared by the whole app, such as request IDs, request logging, and error handling.
- `common/` is for shared primitives, such as base error classes and reusable types.
- `health/` is separated from business modules because `/health` and `/ready` are operational endpoints, not versioned business API.
- `modules/<feature>/` owns code for one business area: router, controller, service, schema, types, repository, and tests as they appear.
- Route files inside modules must define paths relative to their mount point. API version prefixes stay centralized at the app/routing layer.

This mirrors how the project will later move toward NestJS modules without forcing a framework on Day 2.

---

## Fast-Track Optimization Rules

Priority order if time gets tight:

1. auth + authorization + security
2. transactions + idempotency + payments
3. PostgreSQL + Prisma + indexing
4. NestJS modules / guards / pipes / testing
5. Redis + BullMQ
6. observability + failure handling
7. Docker + CI/CD + deployment
8. Next.js integration
9. AI sprint
10. portfolio polish beyond the minimum

Cut first if necessary:
- deep streams theory
- worker_threads theory beyond interview basics
- broad distributed systems abstractions
- optional UI polish
- anything not visible in code, tests, or discussion

---

## Lesson Format (Every Day)

Each lesson contains these **minimum required sections**.  
Extra sections are allowed, but these must remain present and in a sensible order:

1. **Progress / Header** — day number, week, title, estimated time
2. **Main Quest** — mission of the day
3. **Build Delta** — exactly what gets added to the project (with file paths)
4. **Table of Contents** — anchor links for long lessons
5. **Theory** — practical and interview-relevant only, usually 4–7 sections
6. **Frontend → Backend Translation** — bridge from your existing strength
7. **Production Reality** — what real systems do differently
8. **Tricky Points** — mistakes, edge cases, naive vs correct approaches
9. **Practical Tasks** — implementation work derived directly from the Build Delta
10. **Boss Fight** — one deliberate challenge that cannot be skipped
11. **Interview Q&A** — strong-answer practice for the day’s topic
12. **Loot Unlocked** — skills acquired
13. **Checkpoint** — binary done / not done list
14. **Cheat Sheet** — compact interview card in English
15. **Sources Used** — optional but strongly recommended; may appear after the Cheat Sheet

### Lesson Format Rules

- The **Build Delta** for the day is mandatory and must be reflected in the practical tasks.
- The **Cheat Sheet** must be in **English**.
- `Sources Used` may appear after the Cheat Sheet.
- If a lesson template elsewhere conflicts with this ordering, this section wins.
- Progress labels, percentages, and day counters must use the **60-day** program length.


---

# WEEK 1 — Backend Bootcamp: Runtime, HTTP, Postgres, Auth Foundations

**Week theme:** build a credible backend core from zero. By the end of the week, you have a real API with DB-backed products, seller writes, and working auth.

---

## Day 1 — Boot Sequence: Workspace, Runtime, Health, Logging

**Main Quest** — understand the minimal backend runtime model and stand up a strict TypeScript monorepo with the first running API process.

**Build Delta**
- create workspace `offer-60/` with `apps/mercato-api/`, `apps/mercato-web/`, `packages/shared/`, `docs/`
- install Node 24 LTS, pnpm, TypeScript 5.x, ESLint, Prettier, tsx, dotenv, zod, pino, pino-http
- create `apps/mercato-api/src/main.ts` and `apps/mercato-api/src/app.ts`
- add env validation in `apps/mercato-api/src/config/env.ts` — fail fast on missing vars using Zod
- implement `GET /health` returning `{ status: 'ok', uptime: number }`
- implement `GET /ready` with two stub dependency checks (db, redis) that run concurrently
- add pino request logging middleware: method, URL, status code, duration in ms
- add SIGTERM/SIGINT handlers for graceful shutdown
- create first architecture note: `docs/architecture/boot-sequence.md`

**Theory**
- Node.js process model: single thread, event loop, non-blocking I/O — what this means in practice
- Why a blocking CPU operation (e.g. bcrypt with 1M rounds) freezes the entire server even if your code "looks async"
- Event loop phases you need to know: timers → pending callbacks → poll (where I/O waits) → check (setImmediate) → close callbacks
- Microtasks (Promise.then, queueMicrotask) run between every phase — they starve the event loop if chained infinitely
- SIGTERM vs SIGINT: why a graceful shutdown handler is the difference between lost requests and clean exit
- Difference between liveness (`/health`) and readiness (`/ready`): liveness = process is alive, readiness = can accept traffic
- Why broken env must kill startup immediately — silent misconfiguration causes incidents hours later
- Why `console.log` is banned in production: no log levels, no structured fields, no timestamps, cannot be filtered

**Frontend → Backend Translation**
- `main.tsx` bootstraps the React tree → `main.ts` bootstraps the HTTP server
- `useEffect` cleanup for subscriptions → SIGTERM handler for server close
- Browser devtools shows UI state → pino logs show runtime state
- Vite env vars (VITE_*) validated at build time → backend env schema validated at process start

**Production Reality**
- Kubernetes uses `/health` for liveness probes and `/ready` for readiness probes — they behave differently under load
- A service returning `/health: 200` during a DB outage is correct — the process is alive, just not ready
- Config validation that throws at startup is much better than a silent `undefined` that crashes 3 hours later

**Boss Fight** — implement `/ready` so it runs `checkDb()` and `checkRedis()` as stubs concurrently with `Promise.allSettled`, records individual latencies, times out the entire check after 2 seconds using `Promise.race`, and returns 503 if either fails. Explain in writing why `/health` returning 200 during a DB outage is still correct behavior, not a bug.

**Interview Q hints**
- What is the Node.js event loop and why does it matter for backend performance?
- What is the difference between `setImmediate` and `process.nextTick`?
- What is the difference between `/health` and `/ready` endpoints?

**Loot Unlocked**
- monorepo bootstrap discipline
- fail-fast config mindset
- health vs readiness mental model
- first production-style structured logging

**Checkpoint**
- [ ] `pnpm dev` starts the API
- [ ] `/health` returns uptime and status
- [ ] `/ready` runs two checks concurrently and returns 503 if either fails
- [ ] missing required env var kills startup with a clear error
- [ ] SIGTERM is handled

**Cheat Sheet**
- minimal monorepo layout: `apps/`, `packages/`, `docs/`
- env schema pattern: `z.object({ PORT: z.coerce.number().default(3000) })`
- health vs readiness: liveness = alive, readiness = can serve traffic
- log fields to always include: `level`, `time`, `msg`, `requestId`

---

## Day 2 — HTTP Contract, Request IDs, Central Error Shape

**Main Quest** — define the API surface style before the API grows.

**Build Delta**
- add `x-request-id` generation middleware in `apps/mercato-api/src/middleware/request-id.middleware.ts`
- create centralized error middleware in `apps/mercato-api/src/middleware/error.middleware.ts`
- define error classes in `apps/mercato-api/src/common/errors.ts`: `AppError`, `ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`
- implement unified JSON error shape: `{ error: { code: string, message: string, details?: unknown, requestId: string } }`
- define a centralized API prefix constant for v1, for example `API_V1_PREFIX = "/api/v1"`, and mount resource routers through it
- migrate business routes to feature-based folders under `apps/mercato-api/src/modules/<feature>/`
- add stub routes: `GET /api/v1/products`, `GET /api/v1/products/:id`, `GET /api/v1/categories`
- write `docs/architecture/api-contract.md` with error shape + status code decisions

**Theory**
- HTTP status codes you must know cold: 200 / 201 / 204 / 400 / 401 / 403 / 404 / 409 / 422 / 500
  - 400 = bad request (client sent garbage)
  - 401 = unauthenticated (no/invalid token)
  - 403 = authenticated but not authorized (valid token, wrong permissions)
  - 404 = not found (resource doesn't exist or caller has no right to know it exists)
  - 409 = conflict (duplicate key, concurrent edit)
  - 422 = unprocessable entity (syntactically valid but semantically wrong)
- Programmer errors vs operational errors: programmer error = bug in code (throw, crash), operational error = expected failure (DB down, invalid input)
- Why a stable, machine-readable error shape matters: frontend can handle errors uniformly, support can correlate logs
- Request IDs: generated at the edge, propagated through every log line, returned in response headers — they connect a user report to a specific log sequence
- HTTP method semantics: GET = idempotent read, POST = create/non-idempotent action, PUT = full replacement, PATCH = partial update, DELETE = remove

**Frontend → Backend Translation**
- React Error Boundary catches UI errors → Express error middleware catches server errors
- `toast.error(err.message)` on the frontend only works if backend returns a consistent, parseable shape
- Frontend wants `error.code` for programmatic handling, `error.message` for display

**Production Reality**
- Every route inventing its own error shape is a team tax that compounds every sprint
- Request IDs are how support tickets become debuggable — without them you're searching logs by time and guessing
- API version prefixes are public contract, not deploy-time config: keep `/api/v1` centralized in code constants, not `.env`
- Feature-based folders keep related router/controller/service/schema code together; top-level `routes/`, `controllers/`, and `services/` folders become harder to navigate as the API grows

**Boss Fight** — throw all five defined error types from a single temporary test route. Verify each returns the correct HTTP status, the correct `error.code`, and the same `requestId` that appeared in the log line for that request.

**Loot Unlocked**
- HTTP contract discipline
- correlation ID pattern
- reusable application error taxonomy
- machine-readable API surface
- centralized API version prefix discipline
- feature-based backend module structure

**Checkpoint**
- [ ] all errors return `{ error: { code, message, requestId } }`
- [ ] every response includes `x-request-id` header
- [ ] you can explain 401 vs 403 vs 404 without hesitation
- [ ] request ID appears in both the log and the response

**Cheat Sheet**
- error shape: `{ error: { code: string, message: string, requestId: string } }`
- status code decision: 401 = no valid identity, 403 = identity exists but denied
- request ID: generate at entry, log on every line, return in `x-request-id` header

---

## Day 3 — PostgreSQL Awakening: Local DB, Prisma Init, First Schema

**Main Quest** — replace mock thinking with relational thinking.

**Build Delta**
- create `docker-compose.yml` at repo root with PostgreSQL 16 service
- initialize Prisma in `apps/mercato-api/`: `npx prisma init`
- define models in `apps/mercato-api/prisma/schema.prisma`: `User`, `Seller`, `Category`, `Product`
- use `Int` + `_cents` suffix for all money fields (never `Float` or `Decimal` for money)
- add `createdAt` / `updatedAt` timestamps on every model
- run first migration: `npx prisma migrate dev --name init`
- generate Prisma client
- create `apps/mercato-api/src/db/seed.ts` with 1 seller, 3 categories, 12 products
- replace stub product handlers with real Prisma queries
- write `docs/architecture/domain-model-v1.md` with entity-relationship diagram

**Theory**
- Relational fundamentals: Primary Key (PK), Foreign Key (FK), UNIQUE constraint, CHECK constraint, NOT NULL
- FK semantics: if `Product.sellerId` references `Seller.id`, the DB enforces referential integrity — no orphan products
- Cascade rules: `onDelete: Cascade` deletes children automatically, `onDelete: Restrict` prevents parent deletion while children exist — choose intentionally
- Why money must be integers in cents: `0.1 + 0.2 = 0.30000000000000004` in floating point — this causes real financial bugs
- Migrations as part of the codebase: migration files belong in git, they are the audit trail of schema evolution
- `prisma migrate dev` vs `prisma migrate deploy`: dev creates new migrations interactively, deploy applies existing ones in production — never use dev in production
- Naming conventions: tables in PascalCase (Prisma), columns in camelCase, foreign keys as `{model}Id`
- Schema design principle: bad schema choices don't just cause one bug — they leak into every query, every feature, every migration for years

**Frontend → Backend Translation**
- Normalized Redux store (entities by ID) → normalized relational schema (rows linked by FK)
- Mock JSON files in `public/` → Prisma seed scripts
- TypeScript interface `Product` → Prisma model `Product` with enforced DB constraints

**Production Reality**
- Senior backend engineers are expected to justify every column in their schema — "why not nullable?", "why this FK cascade rule?"
- Schema changes after launch require careful migrations; a bad choice made on Day 3 is pain on Day 30

**Boss Fight** — add a required `currency` column of type `String` (e.g. `"USD"`) to the `Product` model. Write the migration without breaking existing seed data. Then describe in writing how you would add this same column to a production table that already has 100,000 rows without locking writes.

**Loot Unlocked**
- real local database workflow
- Prisma migration fundamentals
- money storage discipline
- first marketable domain schema

**Checkpoint**
- [ ] `docker compose up -d` starts Postgres
- [ ] `pnpm prisma migrate dev` succeeds
- [ ] products load from PostgreSQL, not from memory
- [ ] you can explain every field in the core tables and why it's there

**Cheat Sheet**
- `prisma migrate dev` = create + apply (local), `prisma migrate deploy` = apply existing (prod)
- money rule: always `Int` + `_cents`, never `Float`
- FK cascade: `Cascade` = delete children, `Restrict` = block parent delete, `SetNull` = nullify FK

---

## Day 4 — Catalog Read API: Filters, Sorting, Cursor Pagination

**Main Quest** — ship the first real vertical slice: validated input → query → shaped response.

**Build Delta**
- add Zod validation middleware in `apps/mercato-api/src/middleware/validate.middleware.ts`
- implement `GET /api/v1/products` with query params: `limit`, `cursor`, `category`, `seller`, `minPrice`, `maxPrice`, `sortBy` (name/price/createdAt), `order` (asc/desc), `search`
- implement `GET /api/v1/products/:id`
- implement `GET /api/v1/categories`
- return `nextCursor` in list responses: `{ data: Product[], nextCursor: string | null, total?: number }`
- create `docs/interview-notes/pagination.md` comparing offset vs cursor strategies

**Theory**
- Offset pagination (`LIMIT 10 OFFSET 20`): simple but unstable — if a new row is inserted while user is on page 2, they see a duplicate or miss a row on page 3
- Cursor pagination: use the last row's unique field (e.g. `createdAt` + `id`) as cursor, query `WHERE createdAt < $cursor` — stable regardless of inserts/deletes
- Why cursor pagination is better for lists that mutate: social feeds, marketplace listings, any real-time data
- Input validation at the boundary: query params arrive as strings — coerce to numbers, validate ranges, reject unknown fields before they reach service logic
- N+1 query problem (conceptual): fetching 10 products then making 10 separate queries for each product's category = 11 queries instead of 1 join — this compounds at scale
- SQL injection risk with raw queries: never interpolate user input into SQL strings; Prisma parameterizes by default

**Frontend → Backend Translation**
- `useInfiniteQuery` on the frontend relies on stable `nextCursor` from the backend — an offset-based backend breaks infinite scroll when data mutates
- Backend response shape should make UI logic simpler, not require the frontend to massage data

**Production Reality**
- Offset pagination in a high-write catalog (marketplace, social) causes visible duplicate items for users — cursor pagination prevents this

**Boss Fight** — implement both offset and cursor versions of the product list endpoint in a temporary branch. Write down exactly how a duplicate item appears for a user who loaded page 1 with offset, then a new product was inserted at the top, and they loaded page 2. Keep the cursor version. Delete the offset version.

**Loot Unlocked**
- first complete read-side API slice
- cursor pagination implementation
- input validation at the boundary
- N+1 awareness

**Checkpoint**
- [ ] list endpoint supports all filters and returns `nextCursor`
- [ ] query params are validated with Zod before reaching service
- [ ] you can explain cursor pagination failure scenario to an interviewer

**Cheat Sheet**
- cursor query: `WHERE createdAt < $cursor ORDER BY createdAt DESC LIMIT $limit`
- response shape: `{ data: T[], nextCursor: string | null }`
- Zod query schema: coerce strings to numbers, `.optional()` for all filters

---

## Day 5 — Seller Write API: Ownership, Soft Delete, DI by Hand

**Main Quest** — move from read comfort into controlled writes AND introduce the class-based architecture pattern that NestJS will formalize on Day 15.

**Build Delta**
- refactor product handlers into a class-based `ProductsService` in `apps/mercato-api/src/modules/products/products.service.ts`
- refactor auth into a class-based `AuthService` stub in `apps/mercato-api/src/modules/auth/auth.service.ts`
- inject dependencies via constructor: `constructor(private readonly db: PrismaClient) {}` — NO framework yet, just TypeScript
- wire manually in `apps/mercato-api/src/app.ts`: `const productsService = new ProductsService(prisma)`
- implement seller write endpoints: `POST /api/v1/seller/products`, `PATCH /api/v1/seller/products/:id`, `PATCH /api/v1/seller/products/:id/stock`, `DELETE /api/v1/seller/products/:id`
- add `checkOwnership(productId, sellerId)` helper — return 404 (not 403) if seller doesn't own the product
- implement soft delete via `deletedAt: DateTime?` column — add migration
- ensure PATCH updates only fields explicitly provided (partial update semantics)
- add validation DTOs for create/update payloads
- write `docs/architecture/write-side-rules.md`

**Theory**
- PATCH vs PUT: PUT replaces the entire resource (all fields required), PATCH applies partial changes (only provided fields change)
- Why hiding a "Delete" button in the UI is NOT authorization: an attacker ignores the UI entirely and calls the endpoint directly
- Ownership enforcement: the seller ID from the verified JWT must match the product's `sellerId` — every write endpoint must check this
- Why return 404 instead of 403 when the resource exists but the caller doesn't own it: returning 403 confirms the resource exists, leaking information about other sellers' products
- Soft delete (`deletedAt` timestamp): instead of removing the row, set `deletedAt = now()`. Benefits: audit trail, data recovery, foreign key integrity
- **Dependency Injection by hand** — this is the key concept for NestJS readiness:
  - Instead of `import { prisma } from '../db'` (tight coupling), pass `PrismaClient` into the constructor
  - The caller (your `app.ts`) decides which implementation to inject — the service doesn't care
  - This is manual DI. NestJS automates exactly this: it builds the dependency graph and injects for you
  - If you understand "service receives its dependencies from the outside", NestJS `@Injectable()` is just automation

**Frontend → Backend Translation**
- Disabling a button is UX — it helps honest users. Authorization is security — it stops everyone else
- Partial form submit maps to PATCH semantics: send only the changed fields

**Production Reality**
- Ownership checks that live only in middleware break the moment you add a second path to the same data
- Class-based services with constructor injection are standard in every serious Node.js codebase

**Boss Fight** — implement `PATCH /seller/products/:id/stock` so it: (1) rejects negative inventory with a clear 422 error, (2) returns 404 if the product doesn't exist OR if the seller doesn't own it, (3) returns the updated product with the request ID. Then write in `docs/architecture/write-side-rules.md` exactly why 404 is safer than 403 for ownership violations.

**Interview Q hints**
- What is dependency injection and why is it useful?
- What is the difference between authentication and authorization?
- Why would you return 404 instead of 403 on an ownership check?

**Loot Unlocked**
- class-based service architecture (foundation for NestJS)
- constructor injection pattern — "DI by hand"
- ownership enforcement at the service layer
- soft-delete mental model

**Checkpoint**
- [ ] services are classes with `constructor(private db: PrismaClient)`
- [ ] `app.ts` wires services manually: `new ProductsService(prisma)`
- [ ] seller can mutate only their own products
- [ ] stock updates reject negative values
- [ ] soft delete works: row stays in DB, `deletedAt` is set, GET endpoints exclude it

**Cheat Sheet**
- DI by hand: `class Svc { constructor(private db: DB) {} }` — caller provides DB
- ownership check: always compare `resource.sellerId === req.user.id`, return 404 if mismatch
- soft delete filter: always add `where: { deletedAt: null }` to all read queries
- PATCH rule: update only `provided !== undefined` fields

---

## Day 6 — Auth Core: Register, Login, Refresh, Logout

**Main Quest** — build the first real security-critical flow end-to-end.

**Build Delta**
- add bcrypt: `npm install bcryptjs @types/bcryptjs`
- add jsonwebtoken: `npm install jsonwebtoken @types/jsonwebtoken`
- add `RefreshToken` model to Prisma schema: `id`, `tokenHash`, `userId`, `expiresAt`, `createdAt`, `userAgent?`, `ipAddress?`
- run migration for `RefreshToken`
- implement `POST /api/v1/auth/register` — hash password with bcrypt (12 rounds), create user
- implement `POST /api/v1/auth/login` — compare hash, issue access token (15m) + refresh token (7d)
- implement `POST /api/v1/auth/refresh` — verify refresh token hash, issue new access token
- implement `POST /api/v1/auth/logout` — delete refresh token from DB
- store refresh token as `httpOnly` cookie OR in response body — document the choice in `docs/architecture/auth-flow-v1.md`
- add JWT verification middleware that populates `req.user`
- add tests for: invalid password, expired refresh token, nonexistent user

**Theory**
- Access token: short-lived (15 minutes), stateless JWT, verified by signature only — no DB lookup needed
- Refresh token: long-lived (7 days), random opaque string, stored as HASH in DB (not plaintext)
- Why hash the refresh token: if your DB is breached, attackers get hashes — not valid tokens
- Why async bcrypt: bcrypt is intentionally slow (CPU-bound). Sync bcrypt blocks the event loop and freezes all concurrent requests
- bcrypt rounds: 12 is the sweet spot in 2026 — enough entropy, fast enough for login UX
- Token storage options:
  - `httpOnly` cookie: not accessible to JS, immune to XSS, vulnerable to CSRF (mitigate with `SameSite=Strict`)
  - localStorage: accessible to JS, vulnerable to XSS — generally avoided for auth tokens
  - Memory (Redux/Zustand): lost on refresh, requires silent refresh mechanism
- Token family concept: track which refresh token was used to issue a new one — enables detecting reuse (Day 30 will formalize this)

**Frontend → Backend Translation**
- `isLoggedIn` in UI state is just a derived flag — the real session lives in the DB as a refresh token row and in the client as a cookie/token
- Silent token refresh in React Query maps to the `/auth/refresh` endpoint

**Production Reality**
- Refresh endpoints are the highest-value attack target in an auth system — they must be the most carefully implemented
- Token reuse (an attacker stealing and using a refresh token before the legitimate user) is detectable if you track token families — Day 30 adds this

**Boss Fight** — simulate an attacker who intercepts a refresh token and replays it after the legitimate user has already used it to get a new access token. Describe what happens in your current implementation (the old token is still valid until expiry). Then add the minimum schema fields needed so that in Day 30 you can detect reuse: add `replacedByTokenHash` (nullable) to `RefreshToken`. Document this as a placeholder for the rotation + reuse detection pattern.

**Loot Unlocked**
- credential lifecycle thinking
- hashed refresh token storage
- async bcrypt discipline
- JWT verification middleware

**Checkpoint**
- [ ] register/login/refresh/logout work end-to-end
- [ ] passwords stored as bcrypt hash, never plaintext
- [ ] refresh tokens stored as hash, never plaintext
- [ ] JWT middleware populates `req.user` on protected routes
- [ ] you can trace the full token lifecycle from login to logout

**Cheat Sheet**
- access token: JWT, 15m, stateless
- refresh token: random bytes, 7d, stored as bcrypt hash in DB
- bcrypt: always async (`bcrypt.hash`, `bcrypt.compare`), 12 rounds
- cookie flags: `httpOnly: true`, `secure: true` (prod), `sameSite: 'strict'`

---

## Day 7 — Week 1 Review, SQL Drill, TypeScript Decorators Intro

**Main Quest** — consolidate Week 1 AND introduce TypeScript decorators so NestJS on Day 15 is a recognition exercise, not a discovery.

**Build Delta**
- review all code from Days 1–6: remove dead stubs, rename unclear files, standardize folder structure
- do 10 SQL exercises covering: `SELECT`, `WHERE`, `JOIN`, `ORDER BY`, `LIMIT`, `GROUP BY`, `COUNT`, `HAVING`
- answer 10 short interview questions aloud from this week's topics without opening code
- write Sunday build-in-public post
- **Decorator drill:**
  - read TypeScript decorator docs: understand `@` is syntactic sugar for a function call
  - write a `@Log` method decorator that logs the method name before calling it
  - write a `@Validate` class decorator that adds a `.validate()` method — doesn't need to work, just needs to demystify the syntax
  - read (don't implement): NestJS source code for `@Controller()` and `@Get()` — see that they're just `Reflect.metadata` calls
- create 10–15 Anki cards from this week's concepts
- update README with setup instructions

**Theory**
- TypeScript decorators are just functions: `@Controller('products')` is equivalent to `Controller('products')(ProductsController)` — nothing magic
- `Reflect.metadata(key, value)` stores metadata on a class or method that frameworks can read at runtime
- NestJS uses decorators exclusively to: register routes (`@Get`, `@Post`), inject dependencies (`@Injectable`, `@Inject`), apply guards (`@UseGuards`), transform params (`@Body`, `@Param`, `@Query`)
- When you see `@Injectable()` on Day 15, it simply marks the class so NestJS knows to manage its lifecycle
- SQL fluency compounds: every week you'll need slightly more complex queries — start building the muscle now
- Review principle: concepts become yours only when you can explain them without reading code

**Frontend → Backend Translation**
- React's JSX is compiled away by Babel — similarly, TypeScript decorators are compiled away to `Object.defineProperty` calls
- `useContext(AuthContext)` on frontend reads from a tree — `@Inject(AuthService)` on backend reads from NestJS's IoC container

**Production Reality**
- Small cleanup in Week 1 saves hours in Week 4 when the codebase is 5x larger
- Interview confidence comes from repetition, not from reading once

**Boss Fight** — without opening any code, verbally walk through the complete request lifecycle of `GET /api/v1/products?category=electronics&limit=10&cursor=abc`: from TCP connection → Node process → middleware chain → validation → service → Prisma → PostgreSQL → response. Write down every layer you couldn't explain fluently. Fix those gaps in your notes before tomorrow.

**Loot Unlocked**
- TypeScript decorators demystified — NestJS syntax will be familiar on Day 15
- SQL fundamentals reinforced
- Week 1 architecture internalized

**Checkpoint**
- [ ] repo is cleaner than it was on Day 1
- [ ] you can explain the full request lifecycle without reading code
- [ ] you wrote and understand a basic TypeScript method decorator
- [ ] 10 SQL exercises completed
- [ ] weekly build-in-public post is published

**Cheat Sheet**
- decorator syntax: `@Dec` = `Dec(target)` — just a function
- `@Log` method decorator: wraps `descriptor.value` with logging, returns modified descriptor
- `Reflect.metadata('key', val)(target)` — how NestJS stores route metadata
- week 1 weak points to revisit: [fill in personally]

---

# WEEK 2 — Commerce Core: Carts, Orders, Idempotency, Webhooks, Redis, Security

**Week theme:** move from CRUD into real backend concerns — transactions, idempotency, external events, caching, and security hardening.

---

## Day 8 — Cart Schema and Atomic Cart Operations

**Main Quest** — build the commerce state that precedes money, with proper transaction discipline.

**Build Delta**
- add `Cart` and `CartItem` models to Prisma schema: `Cart { id, userId, createdAt }`, `CartItem { id, cartId, productId, quantity, addedAt }`
- add unique constraint: `@@unique([cartId, productId])` — one cart item per product per cart
- run migration
- implement `GET /api/v1/cart` — get-or-create cart for authenticated user
- implement `POST /api/v1/cart/items` — add/update item with quantity, inside a Prisma transaction
- implement `DELETE /api/v1/cart/items/:itemId` — remove item
- return cart with `CartItem[]` including product snapshot fields (name, priceCents, stock)
- write `docs/architecture/cart-model.md`

**Theory**
- Cart vs Order distinction: a cart is mutable intent (can be modified), an order is historical fact (immutable once created) — two different entities
- Why cart mutations need transactions: `get-or-create cart` + `upsert cart item` are two DB operations — without a transaction, a concurrent request can create two carts for the same user
- Prisma transaction syntax: `prisma.$transaction([op1, op2])` (sequential) vs `prisma.$transaction(async (tx) => { ... })` (interactive)
- Junction table: `CartItem` is a many-to-many join between `Cart` and `Product` — `@@unique([cartId, productId])` enforces one row per combination
- Snapshot semantics: when displaying the cart, always re-read current product price and stock — cart stores `productId`, not a frozen price (price is frozen only when order is created)

**Frontend → Backend Translation**
- Redux cart state (in memory) = instant but lost on refresh and not shared across devices
- Backend-persisted cart = recovery across sessions, multi-device, analytics data

**Production Reality**
- "Get or create" patterns are a classic race condition source — always use a transaction or a unique constraint + upsert to make them safe

**Boss Fight** — implement `addToCart(userId, productId, quantity)` so it: (1) gets or creates the cart in a single transaction, (2) upserts the cart item (accumulates quantity on repeated calls), (3) rejects if product doesn't exist or is inactive, (4) rejects if requested quantity exceeds available stock. Then explain in writing: what race condition still remains between "adding to cart" and "actual checkout"?

**Loot Unlocked**
- cart domain modeling
- Prisma interactive transactions
- get-or-create race condition awareness

**Checkpoint**
- [ ] adding the same product twice accumulates quantity
- [ ] adding an out-of-stock product fails fast
- [ ] cart create/item upsert run inside a single transaction
- [ ] you can explain why cart reserve ≠ inventory lock

**Cheat Sheet**
- cart relations: `User → Cart → CartItem → Product`
- unique constraint: `@@unique([cartId, productId])`
- Prisma interactive tx: `prisma.$transaction(async (tx) => { const cart = await tx.cart.upsert(...) })`

---

## Day 9 — Orders and Atomic Checkout

**Main Quest** — convert cart intent into a consistent order record using a full ACID transaction.

**Build Delta**
- add `Order` and `OrderItem` models: `Order { id, userId, status, totalCents, idempotencyKey, createdAt }`, `OrderItem { id, orderId, productId, quantity, priceCents }`
- add `OrderStatus` enum: `PENDING | PAYMENT_PENDING | PAID | FAILED | CANCELLED | REFUNDED`
- run migration
- implement `POST /api/v1/checkout` inside a Prisma interactive transaction:
  1. load cart with items and current product data
  2. validate each item: product exists, is active, stock >= quantity
  3. compute total (`sum(priceCents * quantity)`)
  4. decrement stock for each product
  5. create `Order` record
  6. create `OrderItem` records with **snapshotted** `priceCents` (current price at checkout moment)
  7. clear cart items
  8. return order summary
- write `docs/architecture/checkout-transaction.md` with sequence diagram

**Theory**
- ACID unpacked for commerce:
  - **Atomicity**: all 7 checkout steps succeed or all roll back — no partial state (stock decremented but no order, or order created but stock not decremented)
  - **Consistency**: DB constraints hold after the transaction — FK integrity, stock not negative (via CHECK constraint or application validation)
  - **Isolation**: concurrent checkouts see committed state — two buyers cannot both buy the last item (depending on isolation level)
  - **Durability**: once committed, the order survives a crash — no "order exists in memory but not in DB"
- Price snapshotting: the `OrderItem.priceCents` is copied from the current product price at checkout time — if the seller changes the price later, the order shows what the buyer actually paid
- Where atomicity ends: the checkout transaction only covers DB operations. The payment provider call happens after — if the provider call fails, you need a separate recovery mechanism (idempotency keys, Day 10)
- Transaction isolation levels (PostgreSQL defaults to `Read Committed`): two concurrent transactions can both read `stock = 1` and both try to decrement — this is a TOCTOU race. Fix: use `SELECT ... FOR UPDATE` or optimistic locking (Day 31 territory)

**Frontend → Backend Translation**
- One "Place Order" button click maps to 7 DB operations that must commit atomically
- If any step fails (e.g. product ran out of stock mid-transaction), the whole thing rolls back — no partial damage

**Production Reality**
- Partial checkout failures create real money, stock, and trust problems. ACID is not academic — it's the difference between a reliable system and a support nightmare

**Boss Fight** — deliberately place a `throw new Error('simulated failure')` between stock decrement and order creation inside the transaction. Run checkout. Verify in the DB that stock was NOT decremented (transaction rolled back). Remove the throw. Document what would have happened without the transaction: stock decremented, no order created, user paid but has nothing.

**Loot Unlocked**
- atomic checkout mental model
- price snapshotting discipline
- ACID as practical tool not textbook concept

**Checkpoint**
- [ ] cart converts to order atomically
- [ ] stock decrements and order creation never diverge
- [ ] `OrderItem.priceCents` is a snapshot, not a FK to current product price
- [ ] you can explain ACID letters in the context of this checkout

**Cheat Sheet**
- ACID: Atomic (all or nothing), Consistent (constraints hold), Isolated (no dirty reads), Durable (survives crash)
- price snapshot: copy `product.priceCents` into `OrderItem.priceCents` at checkout time
- Prisma rollback: any `throw` inside `$transaction(async (tx) => {...})` rolls back all operations

---

## Day 10 — Idempotency for Checkout and Order Creation

**Main Quest** — make checkout safe to retry under network uncertainty.

**Build Delta**
- add `Idempotency-Key` header handling to `POST /api/v1/checkout`
- create `IdempotencyRecord` model: `{ key: String @unique, userId, result: Json, statusCode: Int, createdAt }`
- run migration
- on duplicate key: return the stored `result` and `statusCode` without re-executing checkout logic
- add integration tests: fire same checkout request with same key 3 times — verify only one order exists
- document strategy in `docs/architecture/idempotency.md`

**Theory**
- Idempotency definition: an operation is idempotent if performing it multiple times has the same effect as performing it once
- Why networks make idempotency necessary: a client sends a request, gets a timeout — did the server process it? Unknown. The client retries. Without idempotency, the order is created twice
- The pattern: client generates a unique key (UUID) for each *intent*, sends it with every retry. Server uses the key to detect replays and return the cached result
- Race condition in idempotency check: two concurrent requests with the same key can both pass the "key not found" check simultaneously. Fix: the `@unique` constraint on `key` plus a `try/catch` for the conflict error
- `Idempotency-Key` vs `order.id`: the idempotency key exists before the order — it's the client's intent ID, not the server's resource ID
- Stripe-style idempotency: Stripe stores the result for 24 hours and returns it on replay — same pattern, same reasoning

**Frontend → Backend Translation**
- Disable button after click = UX helping honest users
- Idempotency key = backend protection against all retry scenarios including double-click, network retry, page refresh

**Production Reality**
- Mobile networks drop connections constantly. Payment flows WILL be retried. Idempotency is not optional in money-adjacent code.

**Boss Fight** — design two competing idempotency storage strategies: (A) store idempotency key directly on the `Order` record as a unique column, (B) store in a separate `IdempotencyRecord` table with a generic `result: Json` column. Choose one, implement it, and write a 5-line trade-off comparison: what does each approach make easier and harder?

**Loot Unlocked**
- idempotency mental model
- replay-safe checkout semantics
- unique constraint as concurrency guard

**Checkpoint**
- [ ] same checkout request with same key creates exactly one order
- [ ] idempotency record is created atomically with the order (or in a transaction)
- [ ] you can explain idempotency to an interviewer in 60 seconds

**Cheat Sheet**
- idempotency: same key + same operation = same result, regardless of retry count
- storage: `@unique` on `idempotencyKey`, store serialized response
- race fix: catch Prisma `P2002` (unique violation) on idempotency key insert

---

## Day 11 — Simulated Payment Provider and Signed Webhooks

**Main Quest** — build the payment edge where external systems touch yours.

**Build Delta**
- add `Payment` model: `{ id, orderId, status, providerEventId, amountCents, createdAt }`
- add `ProcessedWebhookEvent` model: `{ id, eventId: String @unique, processedAt }` — for dedupe
- create simulated provider service in `apps/mercato-api/src/modules/payments/provider.simulator.ts`
  - `createPaymentSession(order)` returns a signed payload
  - signs with HMAC-SHA256 using `WEBHOOK_SECRET` env var
- implement `POST /api/v1/webhooks/payments`:
  1. read raw body (critical — do NOT parse JSON first)
  2. verify HMAC-SHA256 signature from `x-webhook-signature` header
  3. check `ProcessedWebhookEvent` for this `eventId` — if exists, return 200 immediately (idempotent)
  4. handle `payment.succeeded`: update order status to PAID, create Payment record, insert ProcessedWebhookEvent — all in one transaction
  5. handle `payment.failed`: update order status to FAILED
- write `docs/architecture/webhook-flow.md`

**Theory**
- Webhooks are HTTP callbacks: the payment provider calls YOUR server when an event happens — you don't poll them
- HMAC-SHA256 signature verification: provider computes `HMAC(secret, rawBody)` and puts it in a header. You compute the same with your shared secret and compare. If they match, the payload is authentic and unmodified
- Why raw body is non-negotiable: Express's JSON parser modifies the body (whitespace, key order). HMAC is computed over the exact bytes the sender sent — any modification breaks the signature. Solution: `express.raw({ type: 'application/json' })` on the webhook route only
- Duplicate webhook events: providers retry on your 5xx responses or network errors — you WILL receive the same event multiple times. The `ProcessedWebhookEvent` table with `@@unique([eventId])` prevents double-processing
- Webhook handler must return 200 quickly: providers have short timeouts (5–30s). Do heavy work in a queue job (Day 23), return 200 immediately

**Frontend → Backend Translation**
- Payment redirect to a success page is UX — it can lie (user sees success, payment failed on backend)
- Webhook is the backend truth — your system state must be driven by webhook, not by redirect

**Production Reality**
- Never trust the payment redirect URL parameters as proof of payment. Always wait for the webhook.

**Boss Fight** — write a local script that sends the same signed webhook event twice with a 100ms gap. Verify: (1) the first delivery creates a Payment record and updates the order, (2) the second delivery returns 200 immediately and makes NO additional DB changes. Log the dedupe hit so it's visible.

**Loot Unlocked**
- webhook signature verification pattern
- raw body handling discipline
- duplicate event prevention
- provider event dedupe pattern

**Checkpoint**
- [ ] webhook rejects requests with invalid signatures (401)
- [ ] duplicate webhook events are detected via `ProcessedWebhookEvent` and safely ignored
- [ ] order status updates happen inside a transaction with the ProcessedWebhookEvent insert
- [ ] you can explain why raw body is required for HMAC

**Cheat Sheet**
- HMAC verify: `crypto.createHmac('sha256', secret).update(rawBody).digest('hex')`
- raw body: `express.raw({ type: 'application/json' })` on webhook route only
- dedupe: `ProcessedWebhookEvent { eventId @unique }` — catch P2002 = already processed

---

## Day 12 — Query Tuning: N+1, Indexes, EXPLAIN ANALYZE

**Main Quest** — start thinking like an engineer who owns production latency.

**Build Delta**
- enable Prisma query logging in development: `log: ['query']`
- intentionally create an N+1 in `GET /products` (fetch products, then for each product make a separate query for the seller name) — verify it in logs
- fix the N+1 using `include: { seller: true }` — verify one query in logs
- run `EXPLAIN ANALYZE` on: product list query, order lookup by userId, payment event lookup by eventId
- add indexes:
  - `Product`: `@@index([categoryId])`, `@@index([sellerId])`, `@@index([createdAt])`
  - `Order`: `@@index([userId])`, `@@index([status])`
  - `ProcessedWebhookEvent`: already unique on `eventId`
- record findings in `docs/architecture/query-tuning-week2.md`

**Theory**
- N+1 problem: fetching N rows then making 1 query per row = N+1 total queries. With 100 products, that's 101 DB roundtrips instead of 1 JOIN. Each roundtrip has network latency (~1ms) — 101 ms vs 1 ms at minimum
- PostgreSQL B-tree index: sorted data structure enabling `O(log n)` lookups instead of `O(n)` sequential scans. Automatically used for `=`, `<`, `>`, `BETWEEN`, `ORDER BY` on indexed columns
- When indexes help: filtering by `userId` in `WHERE userId = $1` — without index, PostgreSQL reads every row. With index, goes directly to matching rows
- When indexes hurt: every index slows down writes (INSERT/UPDATE must maintain the index). Don't add indexes speculatively — add them for known query patterns
- Reading `EXPLAIN ANALYZE`:
  - `Seq Scan` = reading every row — usually bad on large tables
  - `Index Scan` = using an index — usually good
  - `cost=X..Y` = estimated cost, actual time in ms
  - `rows=N` = rows returned

**Frontend → Backend Translation**
- Frontend profiling: count rerenders, measure component time
- Backend profiling: count queries, measure query time — same discipline, different layer

**Production Reality**
- Senior backend interviewers will ask: "How did you detect the slowness? How did you verify the fix?" — not just "Did you add an index?"

**Boss Fight** — take `GET /api/v1/products` (with seller name in response), count its queries before and after fixing N+1. Then run `EXPLAIN ANALYZE` before and after adding `@@index([categoryId])` on Product. Write a 10-line postmortem: what was slow, why, what changed, what improved (measured in ms or query count).

**Loot Unlocked**
- query-count awareness
- Prisma N+1 detection and fix
- B-tree index fundamentals
- EXPLAIN ANALYZE literacy

**Checkpoint**
- [ ] product list endpoint makes 1 query (not N+1) with seller info
- [ ] indexes added for known high-frequency query patterns
- [ ] you can read a basic EXPLAIN ANALYZE output

**Cheat Sheet**
- N+1 fix: `include: { seller: true }` in Prisma = JOIN, not N extra queries
- index when: columns in `WHERE`, `ORDER BY`, FK columns used in JOINs
- EXPLAIN: `Seq Scan` = slow on large tables, `Index Scan` = using index

---

## Day 13 — Redis Caching for Catalog Reads

**Main Quest** — add the first non-DB performance layer with proper invalidation strategy.

**Build Delta**
- add Redis to `docker-compose.yml`
- add ioredis: `npm install ioredis @types/ioredis`
- create `apps/mercato-api/src/lib/redis.ts` — connection setup with reconnect strategy
- create `apps/mercato-api/src/modules/cache/cache.service.ts` — `get<T>`, `set<T>`, `del`, `delByPattern`
- cache `GET /api/v1/products` responses with TTL = 60s
- cache key includes serialized filter params: `products:v1:${hash(queryParams)}`
- cache `GET /api/v1/products/:id` with TTL = 300s
- invalidate product cache on: `POST /seller/products`, `PATCH /seller/products/:id`, `DELETE /seller/products/:id`
- add cache hit/miss logging: `logger.info({ cacheHit: true, key })` and `logger.info({ cacheHit: false, key })`
- document strategy in `docs/architecture/catalog-cache.md`

**Theory**
- Cache-aside pattern (the standard): try cache first → on miss, query DB → write result to cache → return result. On write, invalidate the affected cache keys
- TTL (time to live): after TTL expires, the next request is a cache miss and re-populates from DB. Choose TTL based on how stale you can afford the data to be
- Cache key design: must be deterministic and unique per logical request. `products:v1:category=electronics&limit=10` — but what if params arrive in different order? Always normalize/sort before hashing
- Cache stampede: when a cached key expires under high load, hundreds of requests simultaneously miss the cache and hit the DB. Fix: probabilistic early expiration or a distributed lock (Day 30+ territory) — for now, awareness is enough
- When NOT to cache: user-specific data (cart, orders), data that must always be fresh (stock count during checkout), rapidly changing data

**Frontend → Backend Translation**
- `useMemo` and `React.memo` cache computation results for one user in one session
- Backend caching serves hundreds of users — a wrong cached value affects everyone until TTL expires

**Production Reality**
- Redis is useful only if key strategy and invalidation strategy are explicit and reviewed. Cache bugs (stale data shown to users) are hard to reproduce and debug.

**Boss Fight** — design cache keys for `GET /products?category=electronics&limit=10&cursor=abc` so that: (1) `category=electronics&limit=10` and `limit=10&category=electronics` produce the same key, (2) different cursors produce different keys. Then implement `invalidateProductCache(productId)` that deletes both the individual product key and all list keys that might contain it (use Redis key pattern deletion).

**Loot Unlocked**
- cache-aside implementation
- cache key normalization discipline
- invalidation on write
- cache hit/miss observability

**Checkpoint**
- [ ] hot product list reads come from Redis on cache hit
- [ ] seller writes invalidate relevant cache keys
- [ ] cache keys are normalized — param order doesn't create duplicates
- [ ] you can explain one accepted staleness trade-off this caching creates

**Cheat Sheet**
- cache-aside: `get → miss → db → set → return`
- key pattern: `resource:version:${hash(normalizedParams)}`
- invalidation triggers: any write that changes what a cached read would return
- don't cache: auth state, cart, stock during checkout, personal data

---

## Day 14 — Security Baseline, Hardening Pass, NestJS Pipeline Preview

**Main Quest** — lock down obvious attack surfaces AND map your current architecture to NestJS concepts so Day 15 is a recognition exercise, not a discovery.

**Build Delta**
- add `helmet`: `npm install helmet` — configure security headers
- configure CORS: explicit allowlist, not `*`
- add rate limiting to auth routes (`/auth/register`, `/auth/login`, `/auth/refresh`): 10 requests/minute per IP
- cap request body sizes: `express.json({ limit: '1mb' })`
- review all `PATCH`/`POST` endpoints for mass-assignment risk (fields that shouldn't be settable by users)
- run manual security checklist across auth, products, checkout, webhooks
- write `docs/architecture/security-baseline.md`
- **NestJS Pipeline Preview:**
  - create `docs/architecture/nestjs-migration-prep.md`
  - for each Express pattern you've built, write its NestJS equivalent (see theory below)

**Theory**
- Mass assignment: if your PATCH handler does `db.product.update({ data: req.body })` — a malicious user can send `{ "sellerId": "attacker-id" }` and change ownership. Fix: always whitelist updatable fields explicitly
- Brute force protection: rate limiting on auth routes prevents password guessing. 10 req/min per IP is a reasonable starting point
- CORS: `Access-Control-Allow-Origin: *` allows any website to make API calls with a user's cookies. Allowlist your actual frontend origins only
- Payload size limits: unbounded request bodies enable memory exhaustion attacks — always set a limit
- **NestJS Pipeline — how your Express code maps:**

  | What you built in Express | NestJS equivalent |
  |---|---|
  | `app.use(requestIdMiddleware)` | `Middleware` (implements `NestMiddleware`) |
  | `if (!req.user) throw new UnauthorizedError()` | `Guard` (implements `CanActivate`) |
  | `validateSchema(body)` (Zod middleware) | `Pipe` (implements `PipeTransform`) |
  | `try/catch → next(err)` in routes | `ExceptionFilter` (implements `ExceptionFilter`) |
  | `app.use('/products', productsRouter)` | `Controller` with `@Controller('products')` |
  | `new ProductsService(prisma)` | `Provider` with `@Injectable()` |
  | `const productsService = new ProductsService(prisma)` | NestJS IoC container (wired automatically) |

- Request pipeline order in NestJS: `Middleware → Guard → Interceptor (before) → Pipe → Controller handler → Interceptor (after) → ExceptionFilter`
- Why this order matters: Guards run AFTER middleware but BEFORE pipes — auth check happens before input validation. Makes sense: don't validate input from an unauthenticated request

**Frontend → Backend Translation**
- Your Express middleware chain is a manual pipeline — NestJS formalizes it with clear names and lifecycle hooks
- You already know the patterns; Day 15 teaches you the NestJS vocabulary

**Production Reality**
- The most common vulnerabilities are omissions (no rate limiting, no body size limit, CORS wide open) — not sophisticated exploits

**Boss Fight** — without opening your Express code, map every piece of your current auth flow onto the NestJS pipeline diagram. For each layer (middleware, guard, pipe, filter), write one concrete example from your Mercato Pay code. Then write in `docs/architecture/nestjs-migration-prep.md`: "What Express gives us manually vs what NestJS gives us for free."

**Loot Unlocked**
- security baseline hardened
- NestJS vocabulary internalized before Day 15
- pipeline mental model — Guards, Pipes, Filters, Interceptors make sense

**Checkpoint**
- [ ] rate limiting is active on auth routes
- [ ] security headers are set via helmet
- [ ] body size limit is configured
- [ ] you can map every current Express pattern to its NestJS equivalent on paper

**Cheat Sheet**
- NestJS pipeline order: Middleware → Guard → Interceptor → Pipe → Controller → ExceptionFilter
- Guard = auth check, Pipe = validation/transform, Filter = error handling
- security baseline: helmet + CORS allowlist + rate limit + body size limit + mass-assignment check

---

# WEEK 3 — NestJS Migration: Modules, Guards, DTOs, Testing, Deployment

**Week theme:** adopt the framework the market expects while preserving correctness. You already know what NestJS abstracts — now you formalize it.

---

## Day 15 — NestJS Bootstrapping and Architecture Reset

**Main Quest** — migrate to NestJS and understand why every piece of syntax exists.

**Build Delta**
- install NestJS: `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `reflect-metadata`
- create Nest app in `apps/mercato-api/src/app.module.ts`
- bootstrap `AppModule`, `ConfigModule` (using `@nestjs/config`), `PrismaModule`, `HealthModule`
- re-implement `GET /health` and `GET /ready` as a NestJS controller with the `HealthModule`
- integrate pino logger via `nestjs-pino`
- preserve old Express implementation only as a reference branch
- write `docs/architecture/why-nest-now.md` — specifically: what Nest gives you that Express doesn't

**Theory**
- NestJS module system: `@Module({ imports, controllers, providers, exports })` — everything is a module. Modules define boundaries and dependency scope
- `@Injectable()`: marks a class as a provider. NestJS's IoC container will manage its instantiation and inject it where needed. This is the automation of the "DI by hand" you built on Day 5
- `@Controller('products')`: registers the class as an HTTP controller with base path `/products`. Route methods are decorated: `@Get()`, `@Post(':id')`, etc.
- Provider scopes: `DEFAULT` (singleton — one instance for the whole app), `REQUEST` (one instance per request), `TRANSIENT` (new instance per injection). Use singleton by default
- Module lifecycle hooks: `implements OnModuleInit { async onModuleInit() {} }` — runs after module is initialized. Use for: DB connection verification, cache warming. `OnModuleDestroy` — runs on shutdown, use for graceful cleanup
- `ConfigModule.forRoot()`: loads `.env` files, validates with schema, makes config injectable everywhere via `ConfigService`

**Frontend → Backend Translation**
- React component tree (components render other components) → NestJS module tree (modules import other modules)
- `React.createContext` provides values to any descendant → NestJS `exports: [ServiceName]` makes a provider available to importing modules
- `useState` / `useReducer` for component state → providers (singletons) for application-wide state

**Production Reality**
- Companies hire NestJS engineers because consistency matters when teams scale. An Express codebase of 3 developers works fine; at 15 developers without conventions, it becomes chaos.

**Boss Fight** — rebuild the app shell in NestJS and prove that config loading, readiness checks, and structured logging all work exactly as they did in Express. Then write three things NestJS makes easier (dependency resolution, testing with mocks, consistent guard/pipe/filter conventions) and three things it makes heavier (boilerplate, learning curve, slower startup in tests).

**Loot Unlocked**
- NestJS module/provider/controller vocabulary internalized
- DI container understood — not just used
- framework migration confidence

**Checkpoint**
- [ ] Nest app starts and serves `/health` and `/ready`
- [ ] config loading works via `ConfigModule` + `ConfigService`
- [ ] pino logging integrated
- [ ] you can explain: module, provider, controller, DI container — without reading docs

**Cheat Sheet**
- `@Module({ imports: [], controllers: [], providers: [], exports: [] })`
- `@Injectable()` = register as provider, singleton by default
- `@Controller('path')` + `@Get(':id')` = route definition
- module lifecycle: `OnModuleInit` (startup), `OnModuleDestroy` (shutdown)

---

## Day 16 — Products and Categories Modules in NestJS

**Main Quest** — port the read-side catalog into a proper NestJS module structure.

**Build Delta**
- create `apps/mercato-api/src/modules/products/products.module.ts`, `products.controller.ts`, `products.service.ts`
- create `apps/mercato-api/src/modules/categories/categories.module.ts`, `categories.controller.ts`, `categories.service.ts`
- move Prisma behind a `PrismaService` provider (`@Injectable()`, extends nothing, just wraps `PrismaClient`)
- add `GetProductsDto` class with decorators from `class-validator`: `@IsOptional()`, `@IsInt()`, `@Min(1)`, `@IsString()`, `@IsEnum(SortBy)`
- enable `ValidationPipe` globally in `main.ts`: `app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: false }))`
- add Swagger: `@nestjs/swagger` — decorate controllers and DTOs
- port catalog filtering, sorting, and cursor pagination
- document module boundaries in `docs/architecture/nest-products-module.md`

**Theory**
- DTO (Data Transfer Object): a class with validation decorators that defines the shape of incoming data. It's NOT a model — it's the contract at the HTTP boundary
- `ValidationPipe` options:
  - `whitelist: true` — strips any property not in the DTO class (prevents mass assignment automatically)
  - `transform: true` — converts query param strings to their declared types (`@IsInt()` + `transform` converts `"10"` to `10`)
  - `forbidNonWhitelisted: true` — throws an error if unknown properties are sent (stricter than stripping)
- `@Transform()` decorator: run custom transformation on a field — e.g. `@Transform(({ value }) => parseInt(value))` for manual coercion
- Controller vs Service responsibilities: controller handles HTTP concern (parse request, call service, return response), service handles business logic (never knows about `req`, `res`)
- Swagger as living contract: `@ApiProperty()`, `@ApiQuery()`, `@ApiResponse()` — generates interactive docs at `/api/docs`. In portfolio projects, this is the first thing technical reviewers interact with

**Frontend → Backend Translation**
- Zod schema on a React form validates user input at the UI layer → DTO class with `class-validator` validates HTTP input at the API layer
- Same concept, different runtime: Zod runs in the browser, `class-validator` runs in Node.js

**Production Reality**
- `whitelist: true` in `ValidationPipe` silently saves you from mass assignment bugs on every POST/PATCH. It's one line that replaces manually whitelisting fields in every handler.

**Boss Fight** — create a `GetProductsDto` that rejects requests with `minPrice > maxPrice`. Do it in two ways: (1) with `@ValidateIf` and a cross-field validator, (2) by adding a custom validation at the service level. Explain which is better and when you'd choose each. Then explain what `whitelist: true` prevents that your Day 5 manual whitelist also prevented — and why the NestJS approach is more maintainable.

**Loot Unlocked**
- DTO workflow with class-validator
- ValidationPipe auto-whitelisting and auto-transform
- Swagger as API documentation
- controller/service responsibility split

**Checkpoint**
- [ ] catalog endpoints work in NestJS
- [ ] ValidationPipe strips unknown fields automatically
- [ ] string query params are transformed to numbers automatically
- [ ] `/api/docs` shows product endpoints with example schemas

**Cheat Sheet**
- `ValidationPipe({ whitelist: true, transform: true })` — add to `main.ts` globally
- DTO: class with `class-validator` decorators, not an interface
- `@ApiProperty({ example: 10, required: false })` for Swagger docs
- controller = thin HTTP handler, service = business logic, zero HTTP dependency

---

## Day 17 — Auth Module, JWT Guards, Current User Decorator

**Main Quest** — make NestJS own the security surface properly.

**Build Delta**
- create `apps/mercato-api/src/modules/auth/auth.module.ts` with `AuthService`, `AuthController`
- add `@nestjs/jwt` and `@nestjs/passport`, `passport-jwt`
- create `apps/mercato-api/src/modules/auth/guards/jwt-auth.guard.ts` implementing `AuthGuard('jwt')`
- create `apps/mercato-api/src/common/decorators/current-user.decorator.ts` using `createParamDecorator`
- create `apps/mercato-api/src/modules/auth/guards/roles.guard.ts` for role-based access
- move refresh token logic into `AuthService` methods
- create response DTOs: `AuthResponseDto`, `TokenPairDto`
- apply `@UseGuards(JwtAuthGuard)` to protected controllers/routes
- write `docs/architecture/nest-auth-pipeline.md`

**Theory**
- Guards in NestJS: run AFTER middleware, BEFORE pipes and handlers. `canActivate()` returns `true` (continue) or `false` / throws (deny). Use for authentication, authorization, API key checks
- Guards vs Middleware: middleware can't access route metadata (decorators). Guards can — e.g., a guard can read `@Roles('admin')` from the route and check against `req.user.role`
- `createParamDecorator`: creates a custom parameter decorator. `@CurrentUser()` extracts `req.user` and injects it directly into the handler parameter — no more `req.user` boilerplate in every handler
- Authentication vs Authorization pipeline order: guard authenticates first (is this a valid JWT?) → then checks authorization (does this user have the required role?)
- When a guard throws, the `ExceptionFilter` handles it — the handler is never reached. This is the "early exit" principle

**Frontend → Backend Translation**
- `useCurrentUser()` hook on the frontend reads from context — `@CurrentUser()` on the backend injects from the validated request object
- Protected routes in Next.js redirect unauthenticated users — NestJS Guards return 401 before the handler even runs

**Production Reality**
- Auth becomes unmaintainable when every controller manually parses tokens and checks roles. One Guard + one decorator covers the entire application surface consistently.

**Boss Fight** — trace a seller request to `PATCH /seller/products/:id` through the full NestJS pipeline: (1) JWT Guard validates token, (2) `@CurrentUser()` injects user, (3) `RolesGuard` checks role, (4) ownership check in service. Identify where each failure scenario exits: malformed token, expired token, valid token but wrong role, valid role but wrong owner. Write this as a decision tree in `docs/architecture/nest-auth-pipeline.md`.

**Loot Unlocked**
- NestJS Guards internalized
- custom parameter decorators
- clean auth pipeline in request lifecycle

**Checkpoint**
- [ ] protected routes use `@UseGuards(JwtAuthGuard)`
- [ ] `@CurrentUser()` injects the verified user object into handler params
- [ ] you can explain: where does each auth failure exit the pipeline?

**Cheat Sheet**
- guard order in pipeline: middleware → guard → interceptor → pipe → handler
- `@UseGuards(Guard1, Guard2)` — applied left to right
- `createParamDecorator((data, ctx) => ctx.switchToHttp().getRequest().user)`
- guard vs middleware: guards can read route metadata (Reflect), middleware cannot

---

## Day 18 — Checkout and Webhooks Modules in NestJS

**Main Quest** — migrate the most business-critical flows without introducing regressions.

**Build Delta**
- create `apps/mercato-api/src/modules/checkout/checkout.module.ts`, `checkout.service.ts`, `checkout.controller.ts`
- create `apps/mercato-api/src/modules/webhooks/webhooks.module.ts`, `webhooks.service.ts`, `webhooks.controller.ts`
- configure raw body access for the webhook route: use `app.use('/webhooks', express.raw({ type: 'application/json' }))` in `main.ts` before NestJS takes over, OR use a custom middleware on the webhooks module
- port checkout orchestration (idempotency + transaction + stock decrement) into `CheckoutService`
- port webhook verification, dedupe, and order update into `WebhooksService`
- preserve the unified error contract via `ExceptionFilter`
- update integration tests to hit NestJS routes
- write `docs/architecture/nest-payments-flow.md`

**Theory**
- Raw body in NestJS: by default, NestJS (via Express) parses JSON before your handler sees the body. For webhook HMAC verification, you need the raw bytes. Solution: apply `express.raw()` before the NestJS JSON parser, or use a middleware that captures and saves the raw body
- Service orchestration principle: `CheckoutController` calls `CheckoutService.checkout(dto)` — the controller knows nothing about Prisma, transactions, or stock. All business logic is in the service. This makes the service unit-testable without HTTP
- Controller thinness rule: a controller method should be 5-10 lines max — parse input, call service, return result. If business logic is creeping into the controller, move it to the service
- Migration safety: the business rules (ACID transaction, idempotency, webhook dedupe) must work exactly as before after the migration. Write or run integration tests before AND after the migration

**Frontend → Backend Translation**
- A React component should not contain business logic (it belongs in a hook or service) — same principle: controller is the component, service is the hook

**Production Reality**
- Framework migrations that break business-critical flows (payments, webhooks) destroy user trust and create incident war stories. Always run the critical path tests before declaring migration complete.

**Boss Fight** — after migrating to NestJS: trigger one checkout, one successful payment webhook, and one duplicate webhook. All three must produce exactly the same DB state as they did in Express. Write a regression test that encodes this expectation permanently.

**Loot Unlocked**
- framework-safe payment orchestration
- raw body handling in NestJS
- controller/service split as architectural discipline

**Checkpoint**
- [ ] checkout and webhook flows pass in NestJS
- [ ] webhook HMAC verification still works (raw body correctly accessed)
- [ ] duplicate webhook is still safely deduplicated
- [ ] integration tests cover the full checkout + webhook flow

**Cheat Sheet**
- raw body for webhooks: apply `express.raw()` before NestJS JSON parser
- controller thinness: parse → service call → return (max 10 lines)
- migration safety: run integration tests before and after every migration step

---

## Day 19 — NestJS Testing: Unit + Integration

**Main Quest** — make your architecture provable and your refactoring safe.

**Build Delta**
- configure NestJS testing utilities: `@nestjs/testing`, `Test.createTestingModule()`
- write unit tests for `ProductsService`:
  - mock `PrismaService` using `{ provide: PrismaService, useValue: mockPrisma }`
  - test: product not found returns NotFoundError, soft-deleted product not found, pagination cursor works
- write unit tests for `CheckoutService`:
  - mock Prisma, test: out-of-stock fails, idempotency replay returns cached result
- write integration tests using `supertest` against the running Nest app:
  - `POST /auth/register` + `POST /auth/login` → verify token returned
  - `POST /checkout` twice with same idempotency key → verify one order
  - `POST /webhooks/payments` with duplicate event ID → verify no double processing
- create test factories in `test/factories/` for User, Product, Order creation

**Theory**
- Testing pyramid for backend: many unit tests (fast, isolated) → some integration tests (slower, test real flow) → few E2E tests (slowest, test the full system)
- `Test.createTestingModule()`: creates an isolated NestJS module context for testing. You can provide mock implementations for any provider
- When to mock vs when to use real DB: unit tests mock Prisma (fast, no DB needed, test logic isolation). Integration tests use a real test DB (or in-memory SQLite) — test the actual SQL queries
- Supertest: makes HTTP requests against the Nest app without starting a real server — `request(app.getHttpServer()).get('/products')`
- Test factories: helper functions that create valid domain objects in the test DB, reducing test boilerplate and making tests readable
- What NOT to test: NestJS internals (module wiring, DI), Prisma ORM behavior. Test YOUR code: service logic, guard behavior, error responses

**Frontend → Backend Translation**
- Jest + React Testing Library for components → Jest + Supertest for API routes
- Mock `fetch` in frontend tests → mock `PrismaService` in backend tests
- Same principle: isolate the unit under test from its dependencies

**Production Reality**
- Teams that skip backend tests replay every critical flow manually after every risky change. At a 3-developer startup, that's tolerable. At a 10-developer company, it's a bottleneck.

**Boss Fight** — add two permanently-kept regression tests: (1) `GIVEN: same idempotency key WHEN: checkout called twice THEN: exactly one Order in DB`, (2) `GIVEN: same webhook event ID WHEN: webhook called twice THEN: exactly one ProcessedWebhookEvent in DB, order state unchanged`. These tests must run in CI and block merge if they fail.

**Loot Unlocked**
- NestJS testing primitives
- service mocking with DI
- Supertest integration testing
- critical regression suite

**Checkpoint**
- [ ] unit tests for ProductsService and CheckoutService are green
- [ ] idempotency regression test exists and passes
- [ ] webhook dedupe regression test exists and passes
- [ ] you can explain what you intentionally did NOT test yet and why

**Cheat Sheet**
- `Test.createTestingModule({ providers: [Svc, { provide: Dep, useValue: mockDep }] })`
- `const app = moduleRef.createNestApplication(); await app.init()`
- Supertest: `request(app.getHttpServer()).post('/checkout').send(dto).expect(201)`
- mock Prisma: `const mockPrisma = { product: { findMany: jest.fn() } }`

---

## Day 20 — Swagger, Response DTOs, API Surface Polish

**Main Quest** — turn the backend into something another engineer can actually use.

**Build Delta**
- audit all endpoints for response shape consistency — eliminate raw Prisma entity returns
- create response DTOs where Prisma entities leak internal fields: `ProductResponseDto`, `OrderResponseDto`, `AuthResponseDto`
- use `@Exclude()` from `class-transformer` on sensitive fields (password hash, internal IDs you don't want to expose)
- add `ClassSerializerInterceptor` globally to automatically apply `@Exclude()` rules
- add Swagger annotations: `@ApiTags()`, `@ApiOperation()`, `@ApiResponse()`, `@ApiBearerAuth()`, `@ApiProperty()` with examples on all DTOs
- ensure validation errors return `{ error: { code: 'VALIDATION_ERROR', details: [...] } }` shape via exception filter
- create `docs/architecture/api-surface.md` documenting public vs internal fields per entity

**Theory**
- Why not return raw Prisma entities: the Prisma entity includes DB fields you may not want to expose (`passwordHash`, `refreshTokenHash`, `deletedAt`, internal audit fields). If you add a new DB column, it auto-exposes in responses — unintentional API change
- Response DTO decouples your API contract from your DB schema: you can change the DB and keep the API stable, or change the API and keep the DB stable
- `@Exclude()`: marks a class property to be excluded from serialization. Requires `ClassSerializerInterceptor` to be active — it runs the `class-transformer` serialize step on every response
- Swagger documentation is often the first touch-point technical interviewers have with your project — clean, accurate, example-rich docs signal engineering maturity

**Frontend → Backend Translation**
- React component `props` interface — you document exactly what the component accepts and returns
- Response DTO — you document exactly what the API returns (and hides)
- Stable component props prevent breaking changes in consumers → stable response DTOs prevent breaking changes in API clients

**Production Reality**
- One new DB column accidentally appearing in a public API response has caused real security incidents. Response DTOs prevent this by making the API surface explicit and opt-in.

**Boss Fight** — find one endpoint currently returning a raw Prisma entity that includes a field you wouldn't want a client to see (e.g., `passwordHash` on user, `tokenHash` on refresh tokens). Add a response DTO that excludes it. Verify in Swagger and in a Supertest that the field is absent. Then explain: why does `@Exclude()` alone not work — what else must be configured?

**Loot Unlocked**
- response DTO discipline
- `ClassSerializerInterceptor` + `@Exclude()`
- Swagger as engineering artifact
- explicit API surface mindset

**Checkpoint**
- [ ] no raw Prisma entities in HTTP responses
- [ ] `passwordHash` and `tokenHash` fields are excluded from all responses
- [ ] `/api/docs` is useful for a new engineer joining the project
- [ ] you can defend one DTO-vs-entity trade-off choice

**Cheat Sheet**
- `@Exclude()` on class property + `ClassSerializerInterceptor` globally = automatic exclusion
- `@ApiProperty({ example: 'electronics', description: '...' })` for Swagger
- response DTO principle: API contract != DB schema

---

## Day 21 — Deploy NestJS v1 + Week 3 Review

**Main Quest** — get the frameworked backend live and visible to the world.

**Build Delta**
- prepare production `ConfigModule` with env schema validation
- write production Dockerfile (multi-stage: build stage + runtime stage)
- deploy NestJS API to Railway / Fly / Render
- run `prisma migrate deploy` in the deployment pipeline (NOT `prisma migrate dev`)
- verify in production: `/health`, `/ready`, `/auth/register`, `GET /products`, `POST /checkout`
- update README with live API URL and how to use it
- write Sunday build-in-public post about migrating from Express to NestJS
- list top 5 weak spots discovered this week in `docs/architecture/week3-review.md`

**Theory**
- `prisma migrate dev` vs `prisma migrate deploy`: `dev` creates NEW migration files (interactive, for local development). `deploy` applies EXISTING migration files (idempotent, for production). NEVER run `dev` in production — it can create unintended migrations
- Multi-stage Docker build: Stage 1 = install ALL deps, compile TypeScript → Stage 2 = copy compiled output, install production deps only, no TypeScript compiler. Result: image is 3–5x smaller, faster startup, smaller attack surface
- Deployment reveals hidden assumptions: env vars you thought were optional but aren't, Prisma client generation that works locally but fails in Docker, CORS origin that's wrong for the production domain

**Frontend → Backend Translation**
- Deploying a Next.js app (Vercel) takes 2 minutes → deploying a backend with Prisma + migrations requires deliberate pipeline thinking
- A live backend URL multiplies the perceived value of everything else you've built

**Production Reality**
- A project that only runs on your laptop is not portfolio-grade. Live URLs in a README are the difference between "interesting code" and "shipped product."

**Boss Fight** — do a fresh-clone simulation: clone your own repo into a new directory and follow ONLY the README. Every time you have to guess a step, add it to the README. The test is: can a senior engineer join your project and have it running in under 10 minutes with zero guesswork?

**Loot Unlocked**
- production deployment familiarity
- migration/deploy discipline
- README as first impression

**Checkpoint**
- [ ] NestJS API is live with a public URL
- [ ] `prisma migrate deploy` runs in the deployment step
- [ ] `/health`, `/ready`, and `/products` return correct responses in production
- [ ] README is actually usable by someone who has never seen the codebase

**Cheat Sheet**
- `prisma migrate deploy` in CI/CD, NEVER `prisma migrate dev`
- Docker multi-stage: `FROM node:24 AS builder` → `FROM node:24-alpine AS runtime`
- fresh clone test: follow README from scratch, fix every undocumented step

---

# WEEK 4 — Production Depth: Files, Jobs, Realtime, Observability, Docker

**Week theme:** extend the system with the features that turn a good API into a production-like platform.

---

## Day 22 — File Uploads and Object Storage Mental Model

**Main Quest** — add a real file boundary without proxying every upload through the backend.

**Build Delta**
- add `ProductImage` model to Prisma: `{ id, productId, storageKey, url, sizeBytes, mimeType, uploadedAt }`
- run migration
- implement `POST /api/v1/seller/products/:id/images/presign` — returns a presigned upload URL and `storageKey`
- implement `POST /api/v1/seller/products/:id/images/confirm` — after client uploads directly to storage, client calls this to confirm; backend validates metadata and creates `ProductImage` record
- use MinIO locally (add to `docker-compose.yml`) as S3-compatible storage for development
- add file validation: allowed MIME types (`image/jpeg`, `image/png`, `image/webp`), max size (10MB) — validate at confirm step
- document architecture in `docs/architecture/file-upload-flow.md`

**Theory**
- Two upload strategies:
  - **Server proxy**: client → backend → storage. Simple but wastes backend bandwidth and compute. The backend becomes a bottleneck for large files
  - **Presigned URL**: backend generates a signed URL with limited TTL (e.g. 15 minutes) → client uploads directly to storage → client notifies backend of completion. Scales perfectly, backend only handles metadata
- Presigned URL security: the URL is signed with storage credentials and includes permitted file size/type. Attackers can't upload arbitrary files without the backend generating a new URL
- Why not trust the URL the client sends: after upload, never use the URL the client provides. Generate the URL server-side from the `storageKey` you own
- File validation at confirm step: validate MIME type and file size from the storage metadata (HEAD request or storage callback) — not from the client's claimed values

**Frontend → Backend Translation**
- File input `onChange` = UX. What happens to the bytes after the user clicks "upload" is entirely a backend architecture decision
- Presigned URL means the frontend hits the storage service directly — React engineers who haven't done backend often don't know this pattern

**Production Reality**
- Teams that route every upload through the backend regret it when a 50MB video upload ties up a server slot for 30 seconds.

**Boss Fight** — implement the full presigned upload flow end-to-end: (1) client calls `POST /presign` → gets `{ uploadUrl, storageKey }`, (2) client uploads directly to MinIO using the `uploadUrl`, (3) client calls `POST /confirm` with `storageKey` → backend creates `ProductImage` record. Reject confirmation if the file doesn't exist in storage (verify with a HEAD request).

**Loot Unlocked**
- presigned upload architecture
- object storage mental model
- file metadata vs file bytes separation

**Checkpoint**
- [ ] presigned URL flow works end-to-end with MinIO
- [ ] confirm endpoint validates that the file actually exists in storage
- [ ] `ProductImage` record is only created after confirmed upload
- [ ] you can explain why proxying uploads through the backend doesn't scale

**Cheat Sheet**
- presigned flow: backend signs URL → client uploads to storage directly → client confirms → backend records metadata
- never trust client-provided file URLs — always derive from `storageKey`
- validate: MIME type + file size at server side, not client claim

---

## Day 23 — BullMQ and Background Jobs

**Main Quest** — move side effects out of the request path.

**Build Delta**
- add BullMQ and ioredis: `npm install bullmq ioredis`
- create `apps/mercato-api/src/modules/queue/queue.module.ts`
- create queues: `order-notifications`, `webhook-retries`, `stock-alerts`
- implement workers in `apps/mercato-api/src/workers/`:
  - `order-notification.worker.ts`: sends email stub on order success
  - `webhook-retry.worker.ts`: retries failed webhook side effects
  - `stock-alert.worker.ts`: alerts seller when stock < 5
- configure retry with exponential backoff: `attempts: 3, backoff: { type: 'exponential', delay: 1000 }`
- configure dead-letter behavior: after 3 failures, move to `failed` state, log with full error context
- enqueue `order-notification` from checkout success
- enqueue `stock-alert` from stock update
- add job event listeners for `completed`, `failed`, `stalled`
- document queue architecture in `docs/architecture/queue-design.md`

**Theory**
- Why not do all work in the request handler: email sending, notifications, retries — these add latency to the response AND if they fail, they fail the user's request. Moving them to a queue: response is fast (enqueue = ~1ms), failures are retried asynchronously, request is decoupled from side effects
- BullMQ architecture: Producer adds job to Redis queue → BullMQ Worker polls Redis → Worker processes job → on failure, BullMQ retries based on config
- Exponential backoff: attempt 1 after 1s, attempt 2 after 2s, attempt 3 after 4s — avoids hammering a flaky service. With jitter (random delay added), avoids thundering herd
- Dead-letter queue (failed state): after all retries exhausted, job moves to `failed` state. Monitor this: it indicates a systemic problem (email provider down, external service broken)
- At-least-once delivery: BullMQ guarantees a job will be processed at least once. If the worker crashes mid-job, BullMQ retries it. YOUR job processor must be idempotent — running it twice must not cause double emails, double charges

**Frontend → Backend Translation**
- A single button click can fan out to: order email, seller notification, low-stock alert, analytics event — all without blocking the response
- Background jobs are the backend equivalent of `requestIdleCallback` — defer non-critical work

**Production Reality**
- Email and notifications must NOT fail the checkout response. A broken email provider should not prevent users from buying.

**Boss Fight** — take one side effect currently done inline in the checkout service (e.g., sending an order notification) and move it to a BullMQ job. Simulate a worker failure (throw inside the processor). Verify BullMQ retries with exponential backoff. Check the `failed` state after all retries are exhausted. Verify the original checkout response was not affected.

**Loot Unlocked**
- background job mental model
- BullMQ retry/backoff configuration
- at-least-once semantics awareness
- dead-letter job monitoring

**Checkpoint**
- [ ] at least one side effect is in a queue, not in the request path
- [ ] retry with exponential backoff is configured
- [ ] failed jobs are visible and logged
- [ ] you can explain: what changes for the user if the email job fails?

**Cheat Sheet**
- `new Queue('name', { connection })` + `new Worker('name', processor, { connection, concurrency: 5 })`
- retry config: `{ attempts: 3, backoff: { type: 'exponential', delay: 1000 } }`
- idempotent job: safe to run twice — check if side effect already happened before doing it
- dead letter: `queue.getFailed()` — monitor these in production

---

## Day 24 — Realtime Order Status with SSE or WebSocket

**Main Quest** — make the order state visible as it changes, without polling.

**Build Delta**
- choose SSE vs WebSocket and justify the choice in `docs/architecture/realtime-design.md`
- implement order-status stream endpoint: `GET /api/v1/orders/:id/status-stream` (SSE) or a WebSocket gateway
- emit status updates when: payment webhook lands, BullMQ job completes, order status changes
- create a minimal dev test page (plain HTML) that subscribes and displays status transitions: `PENDING → PAYMENT_PENDING → PAID`
- handle client disconnection gracefully (clear server-side subscription)
- document event names and payload shapes

**Theory**
- SSE (Server-Sent Events): HTTP connection kept open, server pushes events as `data: {json}\n\n`. One-way (server → client). Simple, built into browsers, works with HTTP/2. Good for: order status, notifications, feeds
- WebSocket: full-duplex connection, both sides can send. More complex setup. Good for: chat, collaborative editing, games — anything requiring client-to-server real-time messages
- For order status updates: the client only needs to receive, not send. SSE is the simpler, correct choice
- Polling alternative: client requests `GET /orders/:id` every 2 seconds. Works but wastes bandwidth, adds DB load, has 2s lag. SSE pushes in <100ms with no polling overhead
- Scaling consideration: SSE/WebSocket connections are persistent. With 10,000 concurrent users and one server, that's 10,000 open connections. At scale, you need Redis pub/sub to broadcast events across multiple server instances (Day 35+ territory)

**Frontend → Backend Translation**
- `EventSource` browser API connects to SSE endpoint — no library needed
- `useEffect(() => { const es = new EventSource('/orders/123/status-stream'); es.onmessage = ... }, [])`

**Production Reality**
- Loading spinners lie when backed by polling with slow intervals. SSE makes the backend truth visible to the user immediately.

**Boss Fight** — build the smallest SSE implementation that proves value: a dev HTML page that subscribes to `GET /orders/:id/status-stream` and shows status transitions in real time. Then trigger the full flow: checkout → webhook → BullMQ job → each status change appears in the browser without polling. Explain when you'd switch from SSE to WebSocket.

**Loot Unlocked**
- SSE vs WebSocket decision framework
- realtime status delivery
- server-side subscription lifecycle

**Checkpoint**
- [ ] status changes push to connected clients without polling
- [ ] client disconnection cleans up server-side resources
- [ ] you can justify SSE vs WebSocket for this use case
- [ ] event payload shape is documented

**Cheat Sheet**
- SSE: `res.setHeader('Content-Type', 'text/event-stream')` + `res.write('data: ${json}\n\n')`
- WebSocket: use `@nestjs/websockets` with `@WebSocketGateway()`
- SSE for: one-way push (order status, notifications). WebSocket for: two-way (chat, collaborative)
- scaling SSE/WS: Redis pub/sub to broadcast across server instances

---

## Day 25 — Structured Logging and Request Context Propagation

**Main Quest** — make debugging scale beyond `grep` and hope.

**Build Delta**
- add `AsyncLocalStorage` for request context in `apps/mercato-api/src/common/context/request-context.ts`
- create a middleware that sets `{ requestId, userId, sessionId }` in `AsyncLocalStorage` at the start of every request
- update `PinoLogger` configuration to automatically read from `AsyncLocalStorage` and include context fields in every log line
- add specific log events:
  - `auth.login.success` / `auth.login.failure` with `{ userId, ip }`
  - `checkout.started` with `{ userId, cartItemCount, totalCents }`
  - `checkout.completed` with `{ orderId, totalCents, durationMs }`
  - `webhook.received` with `{ eventType, eventId }`
  - `webhook.duplicate` with `{ eventId }` (dedupe hit)
  - `job.failed` with `{ queue, jobId, attemptsMade, error }`
- split dev vs prod log format: dev = pretty-print (human readable), prod = JSON (machine parseable)
- document conventions in `docs/architecture/logging.md`

**Theory**
- Structured logs (JSON) vs unstructured logs (strings): `{ level: 'info', msg: 'checkout completed', orderId: '123', totalCents: 4999, durationMs: 45 }` vs `INFO: checkout completed for order 123 took 45ms`. Structured = filterable, queryable, correlatable. Unstructured = readable, not filterable
- `AsyncLocalStorage`: Node.js's built-in mechanism to store data that flows with the async execution chain. Like a thread-local variable in multi-threaded languages. Once you set `requestId` at the request start, every `async/await` called from that request can read it — no need to pass it through every function
- Log levels and when to use each: `debug` = verbose dev-only details, `info` = expected business events (login, checkout, order status), `warn` = unexpected but recoverable (cache miss on critical key, retry attempt), `error` = unexpected failure requiring attention
- Business-event logs vs debug logs: `checkout.completed` is a business event — you'll query it for analytics. `cache.set called with key` is a debug log — only useful when debugging

**Frontend → Backend Translation**
- Browser console logs are local and ephemeral — disappear on refresh
- Backend logs are operational evidence — stored, queried, alerted on. They're the system's audit trail

**Production Reality**
- "Customer says they paid but order shows pending" — without structured logs with `requestId` + `orderId` + `eventId`, this takes hours to debug. With them, it takes minutes.

**Boss Fight** — design the exact 6–8 log events that would let you reconstruct this incident: "customer completed checkout, provider charged them, but order shows PAYMENT_PENDING". Implement those log events. Then query your dev logs and trace the complete path of one checkout from HTTP request to BullMQ job completion using only log lines.

**Loot Unlocked**
- `AsyncLocalStorage` context propagation
- business-event log discipline
- structured log queries

**Checkpoint**
- [ ] every log line from a request includes `requestId` automatically
- [ ] checkout flow is reconstructable from logs alone
- [ ] log levels are used correctly: business events at `info`, failures at `error`
- [ ] dev logs are human-readable, prod config outputs JSON

**Cheat Sheet**
- `AsyncLocalStorage`: set at middleware entry, read anywhere in the async chain without passing props
- log levels: `debug` (dev noise), `info` (business events), `warn` (recovered failures), `error` (unrecovered failures)
- structured log: `logger.info({ orderId, durationMs }, 'checkout.completed')` — message last

---

## Day 26 — OpenTelemetry Basics: Traces and Metrics

**Main Quest** — add the minimum observability layer that a serious backend has.

**Build Delta**
- add OpenTelemetry: `@opentelemetry/sdk-node`, `@opentelemetry/auto-instrumentations-node`
- create `apps/mercato-api/src/telemetry/tracing.ts` — initialize OTel SDK BEFORE any other imports in `main.ts`
- auto-instrumentation covers: HTTP requests, PostgreSQL queries, Redis operations
- add manual spans for: checkout service logic, webhook verification, BullMQ job processing
- add span attributes: `{ 'order.id': orderId, 'order.total_cents': totalCents }` on checkout spans
- expose metrics (optional but valuable): request latency histogram, job failure counter, cache hit/miss counter
- use Jaeger locally (add to `docker-compose.yml`) to visualize traces
- document choices in `docs/architecture/otel-basics.md`

**Theory**
- Three pillars of observability: Logs (what happened), Metrics (how often / how much), Traces (where time was spent)
- Distributed trace: a single user request is represented as a tree of `spans`. Root span = HTTP request. Child spans = DB queries, Redis calls, external HTTP calls, function logic. Each span has start time, end time, attributes, and status
- Why traces beat logs for performance debugging: logs tell you something happened, traces show you the TIMELINE — which DB query took 500ms, which Redis call was slow
- Span attributes: key-value pairs attached to a span. Use them to make traces filterable: `{ 'user.id': '123', 'order.id': '456' }` — now you can find all traces for a specific order
- Auto-instrumentation: `@opentelemetry/auto-instrumentations-node` patches Prisma, ioredis, and `http` automatically — zero code change needed for basic tracing

**Frontend → Backend Translation**
- Browser Performance API (`performance.mark`, `performance.measure`) traces frontend work
- OpenTelemetry traces backend work — same concept, different layer

**Production Reality**
- Simple instrumentation changes how you reason about slowness. "The checkout is slow" becomes "specifically, the stock decrement query takes 200ms under load."

**Boss Fight** — instrument the checkout service with a manual span wrapping the entire transaction. Add child spans for each major step: cart load, stock validation, stock decrement, order creation. Run checkout and find the span in Jaeger. Identify the slowest segment. If everything is fast locally, add an artificial `await sleep(100)` and verify the trace shows it clearly in the right span.

**Loot Unlocked**
- distributed tracing vocabulary
- manual span creation
- Jaeger trace visualization
- performance storytelling

**Checkpoint**
- [ ] HTTP requests automatically create root spans
- [ ] checkout has a manual span with child spans per step
- [ ] spans are visible in Jaeger with correct timing
- [ ] you can explain: logs vs metrics vs traces and when each helps

**Cheat Sheet**
- initialize OTel FIRST: `import './telemetry/tracing'` before any other import in `main.ts`
- manual span: `tracer.startActiveSpan('checkout', (span) => { try { ... } finally { span.end() } })`
- span attributes: `span.setAttribute('order.id', orderId)`
- three pillars: logs = what, metrics = how much, traces = where time went

---

## Day 27 — Docker and CI Pipeline

**Main Quest** — make the project reproducible and reviewable by someone else.

**Build Delta**
- write production Dockerfile in `apps/mercato-api/Dockerfile`:
  - Stage 1 (`builder`): `FROM node:24` — install all deps, compile TypeScript, run `prisma generate`
  - Stage 2 (`runtime`): `FROM node:24-alpine` — copy compiled output from builder, install prod-only deps
  - Add `.dockerignore`: exclude `node_modules`, `.git`, `*.test.ts`, `src/`
- refine `docker-compose.yml` with `mercato-api`, `postgres`, `redis`, `minio`, `jaeger` services
- add GitHub Actions workflow in `.github/workflows/ci.yml`:
  - `install` → `lint` → `type-check` → `test` → `build`
  - Run Prisma migrations against a test PostgreSQL service container
  - Cache `node_modules` between runs
- ensure `prisma migrate deploy` is called in the Docker entry point for production
- document dev bootstrap in README with exact commands

**Theory**
- Multi-stage Docker builds: Stage 1 has TypeScript compiler, dev dependencies, build tools — heavy. Stage 2 copies only compiled JavaScript and production dependencies — lightweight (Node.js alpine image = ~70MB). Smaller image = faster deploys, smaller attack surface
- `.dockerignore`: prevents large directories from being sent to Docker build context. Without it, `node_modules` (often 500MB+) is sent even though it will be re-installed inside the container
- Why CI matters: "works on my machine" is not engineering. CI runs the same checks on every commit, on a clean machine, regardless of developer environment differences
- CI pipeline stages: install (fast, cache node_modules) → lint (fast, catches style/import errors) → type-check (medium, TypeScript compiler) → test (slow, runs against test DB) → build (medium, compiles)

**Frontend → Backend Translation**
- Vercel / Netlify CI for frontend → GitHub Actions for backend
- Same idea: every push triggers an automated build and test run

**Production Reality**
- A project that only runs on your laptop is not portfolio-grade. Recruiters and interviewers clone repos and check if they can run them.

**Boss Fight** — simulate a fresh clone: clone your own repo into a new directory. Follow ONLY the README. Time yourself. Fix every undocumented step. The target: a senior engineer should have the full development environment running in under 10 minutes with zero guesswork.

**Loot Unlocked**
- multi-stage Docker builds
- GitHub Actions CI pipeline
- README as first impression

**Checkpoint**
- [ ] `docker build` produces a working image
- [ ] multi-stage build: runtime image is Alpine-based
- [ ] GitHub Actions CI runs lint + type-check + test on every push
- [ ] fresh clone + README = working environment in <10 minutes

**Cheat Sheet**
- multi-stage: `FROM node:24 AS builder` → `FROM node:24-alpine AS runtime`
- `.dockerignore`: `node_modules`, `.git`, `dist`, `*.test.ts`
- CI essential steps: install → lint → typecheck → test (with DB) → build
- `prisma generate` must run in Docker before starting the app

---

## Day 28 — Failure Day and Week 4 Review

**Main Quest** — practice resilience and consolidate week 4.

**Build Delta**
- simulate Redis unavailable (stop Redis container) — verify product list falls back to DB, logs show cache miss
- simulate slow DB (use `pg_sleep(3)` in a query) — observe `/ready` return 503, traces show slow span
- replay duplicate webhook — verify safety (already tested Day 11, verify still works with BullMQ jobs)
- force one BullMQ job to fail 3 times and document retry behavior in logs
- create `docs/architecture/failure-scenarios.md` with: scenario, expected behavior, current behavior, gap/fix
- publish Sunday build-in-public post focused on resilience and observability

**Theory**
- Transient vs persistent failure: transient = flaky network, temporary DB overload (retry helps). Persistent = misconfigured env, wrong SQL query (retry doesn't help, alert needed)
- Graceful degradation: if Redis is down, serve product lists from DB (slower but correct). Better than returning 500. Document your degradation strategy
- Resilience is an interview differentiator: most candidates explain happy paths. Senior candidates explain failure modes and recovery strategies

**Frontend → Backend Translation**
- Frontend graceful degradation: show skeleton loader instead of blank screen. Backend: serve from DB instead of cache. Same principle — degrade helpfully, not silently

**Production Reality**
- "What happens when Redis goes down?" is a real senior interview question. If your answer is "I haven't thought about that," you're not senior-level yet.

**Boss Fight** — create a failure-scenario table with 5 scenarios: (1) Redis unavailable, (2) DB slow (>2s response), (3) payment webhook unreachable, (4) BullMQ worker crash mid-job, (5) disk full (can't write logs). For each: expected behavior, current behavior, match/mismatch. Fix at least two mismatches today.

**Loot Unlocked**
- failure-mode reasoning
- graceful degradation design
- week 4 consolidation

**Checkpoint**
- [ ] Redis outage doesn't return 500 — falls back to DB
- [ ] `/ready` returns 503 during simulated DB slowness
- [ ] you can narrate the outcome of each failure drill
- [ ] failure-scenarios.md is written and honest about gaps

**Cheat Sheet**
- failure types: transient (retry helps) vs persistent (alert + investigate)
- graceful degradation: cache miss → DB fallback, log the miss as `warn`
- `/ready` timeout: `Promise.race([checkDeps(), sleep(2000).then(() => throw)])`

---

# WEEK 5 — Authorization, Fintech Correctness, Search, System Design

**Week theme:** deepen the project where senior interviews live — permissions, money correctness, reconciliation, architecture reasoning.

---

## Day 29 — RBAC and Record-Level Authorization

**Main Quest** — separate identity from permission with explicit, testable authorization rules.

**Build Delta**
- add `Role` enum to Prisma `User`: `BUYER | SELLER | ADMIN`
- create `apps/mercato-api/src/modules/auth/guards/roles.guard.ts` — reads `@Roles('SELLER')` metadata, checks `req.user.role`
- create `@Roles()` decorator using `SetMetadata`
- protect routes: admin-only (`GET /admin/*`), seller-only (`POST /seller/products`), buyer-only (`POST /checkout`)
- add ownership service helper `checkProductOwnership(productId, sellerId)` — reusable for all seller write operations
- write `docs/architecture/authz-model.md` classifying every route as: public, authenticated, role-protected, record-level protected, or both

**Theory**
- Authentication vs Authorization (non-negotiable interview concept):
  - Authentication: "Who are you?" — JWT verification, session lookup
  - Authorization: "What are you allowed to do?" — role check, ownership check
  - They are separate concerns. A valid JWT doesn't mean the user can do everything
- RBAC (Role-Based Access Control): permissions are granted to roles, users are assigned roles. `SELLER` role gets write access to products, `BUYER` gets checkout access, `ADMIN` gets everything
- Record-level authorization: even within a role, access is scoped. A seller can only edit THEIR products, not other sellers'. Role check is coarse-grained, ownership check is fine-grained. Both are needed
- Permission logic placement: put RBAC in Guards (reusable, declarative), put ownership checks in Services (they need DB access to check the record's owner)

**Frontend → Backend Translation**
- `<SellerDashboard />` visible only to SELLER role — UX convenience. Backend `RolesGuard` — security enforcement
- Hiding routes in a React Router guards component doesn't stop API calls

**Production Reality**
- "I checked the role but forgot to check ownership" is how real data leaks happen. Both checks are always needed for resources that belong to a specific user.

**Boss Fight** — classify all 20+ routes in Mercato Pay: public / authenticated / role-protected / record-level protected. For each classification, verify the implementation matches. Write down any route where the implementation doesn't match the classification — these are security bugs. Fix at least two.

**Loot Unlocked**
- RBAC + record-level authorization pattern
- role guard with metadata decorator
- authorization model documented and tested

**Checkpoint**
- [ ] `RolesGuard` enforces role restrictions declaratively with `@Roles()`
- [ ] ownership checks exist in services for all seller write operations
- [ ] you can explain: why RBAC alone is not enough without ownership checks

**Cheat Sheet**
- RBAC: `@Roles('SELLER')` + `RolesGuard` = role check at route level
- ownership: `productService.checkOwnership(productId, userId)` in service = record-level
- authn vs authz: authentication = identity, authorization = permission

---

## Day 30 — Refresh Token Hardening and Session Security

**Main Quest** — take auth from "works" to "production-grade."

**Build Delta**
- add `tokenFamily` field to `RefreshToken` (UUID, set at login, inherited on rotation)
- implement formal rotation: on every `/auth/refresh`, invalidate the used token AND issue a new one with the same `tokenFamily`
- implement basic reuse detection: if an already-invalidated token is presented, invalidate ALL tokens in that `tokenFamily` (security breach response)
- add `POST /auth/logout-all` — invalidates all refresh tokens for the current user
- add `lastUsedAt` and `userAgent` fields to `RefreshToken` for session transparency
- update `docs/architecture/auth-flow-v2.md` with rotation + reuse detection sequence diagram

**Theory**
- Refresh token rotation: every use of a refresh token produces a new refresh token. The old one is invalidated. This limits the damage window if a token is stolen — it's valid only once
- Token family: all refresh tokens from a single login share a `tokenFamily` UUID. If an expired/invalidated token from a family is presented (reuse), it means the token was stolen and used by an attacker. Response: invalidate the ENTIRE family — force re-login
- Why rotation alone isn't enough: if an attacker steals a refresh token before the user uses it, the attacker can use it, get a new token, and the user's next refresh also succeeds. But with family tracking + reuse detection, when the user's "old" token is replayed, the family is invalidated
- Session transparency: showing users their active sessions (device, last used, IP) is both a security feature and a trust builder

**Frontend → Backend Translation**
- "Remember me" checkbox is a UX hint. Behind it is a refresh token with a longer TTL, stored in `httpOnly` cookie. The security mechanics are entirely backend

**Production Reality**
- Senior auth questions always include: "How do you handle stolen refresh tokens?" — this implementation gives you a real answer with code to back it up.

**Boss Fight** — simulate: (1) user logs in → gets refresh token A, (2) attacker steals token A, (3) user does a refresh → token A invalidated, gets token B, (4) attacker tries token A — trigger reuse detection, entire family invalidated, (5) user's next refresh fails — they must re-login. Implement and verify each step. Write the security story in 3 sentences.

**Loot Unlocked**
- refresh token rotation implementation
- token family reuse detection
- logout-all capability
- interview-grade auth security story

**Checkpoint**
- [ ] every refresh issues a new token and invalidates the old one
- [ ] reusing an invalidated token invalidates the entire family
- [ ] logout-all invalidates all sessions for the user
- [ ] you can explain this security model in 2 minutes

**Cheat Sheet**
- token family: shared UUID across all tokens from one login session
- rotation: use → invalidate old → issue new (same family)
- reuse detection: invalidated token presented → invalidate entire family → force re-login

---

## Day 31 — Money Model and Ledger Foundations

**Main Quest** — make the project look like fintech, not just e-commerce.

**Build Delta**
- create money utility module in `packages/shared/src/money.ts`: `add`, `subtract`, `multiply`, `toCents`, `fromCents`, `format`, currency code validation
- add `LedgerEntry` model: `{ id, orderId, type: LedgerEntryType, amountCents, currency, createdAt }`
- add `LedgerEntryType` enum: `BUYER_PAYMENT | SELLER_CREDIT | PLATFORM_FEE | REFUND`
- on payment success (in the webhook handler): create ledger entries inside the same transaction that updates order status
  - BUYER_PAYMENT: what the buyer paid
  - SELLER_CREDIT: what the seller receives (after platform fee)
  - PLATFORM_FEE: platform's cut
- add `GET /admin/ledger` endpoint — paginated list with filter by type, date range
- document assumptions and explicit simplifications in `docs/architecture/ledger-v1.md`

**Theory**
- Integer money: always store in the smallest currency unit (cents for USD, pence for GBP). Never use Float or Decimal — floating point arithmetic has precision errors that compound in financial calculations
- Currency codes: always store as ISO 4217 codes (`USD`, `EUR`, `GBP`) — never as symbols (`$`, `€`). Always validate currency codes — don't accept arbitrary strings
- Ledger entries as immutable facts: instead of updating a `balance` column (mutable state that loses history), create immutable ledger entries. Current balance = `SUM(credits) - SUM(debits)`. This gives you full audit trail
- Double-entry accounting (simplified): every transaction creates at least two entries that balance. Buyer pays $50 → BUYER_PAYMENT: -$50, SELLER_CREDIT: +$47.50, PLATFORM_FEE: +$2.50. All entries sum to zero
- What to explicitly NOT implement (and say so in interviews): multi-currency FX conversion, tax calculation, regulatory compliance — these require domain experts. Acknowledge the simplifications

**Frontend → Backend Translation**
- UI displays `$49.99` — frontend formats from cents: `(priceCents / 100).toFixed(2)`. The formatting is presentation, the storage is data. Never mix them

**Production Reality**
- "How do you store money?" is a common senior backend question. Answering "cents as integers with ISO currency codes" with a reason shows real backend experience.

**Boss Fight** — choose the smallest ledger model you can still defend to an interviewer. Implement it. Then write three explicit simplifications: what your ledger does NOT handle that a real fintech ledger would. Prepare to explain each simplification and what you would add to handle it in a real system.

**Loot Unlocked**
- money domain maturity
- immutable ledger pattern
- fintech credibility in portfolio

**Checkpoint**
- [ ] payment success creates ledger entries atomically with order status update
- [ ] money utilities handle addition, subtraction without floating point errors
- [ ] you can explain derived balance thinking
- [ ] simplifications are documented and you can defend them

**Cheat Sheet**
- storage: `Int` cents, ISO 4217 currency code string
- ledger: immutable entries, never update. Balance = `SUM(credits) - SUM(debits)`
- never: `Float`, `Decimal`, currency symbols in storage

---

## Day 32 — Reconciliation Report

**Main Quest** — show that your system cares about correctness after the payment event.

**Build Delta**
- create `apps/mercato-api/src/modules/admin/reconciliation.service.ts`
- implement reconciliation logic:
  - fetch all orders in `PAID` status for a date range
  - for each order, verify: payment record exists, ledger entries exist, total matches order total
  - fetch all webhook events from `ProcessedWebhookEvent` for the period
  - cross-check: orders with `PAID` status have a corresponding `payment.succeeded` webhook
- expose `GET /admin/reconciliation?from=&to=` returning: `{ matched: number, mismatches: Mismatch[], totals: { expectedCents, actualCents } }`
- create a seed scenario with one intentional mismatch (order PAID but no ledger entry)
- verify the reconciliation report catches it
- document in `docs/architecture/reconciliation.md`

**Theory**
- Why reconciliation exists even when payment "succeeded": networks drop, webhooks get missed, bugs create partial state. Reconciliation finds these cases before they become permanent data corruption
- Internal truth vs provider truth: your DB says order is PAID. Provider says `payment.succeeded` event was sent. These SHOULD match — reconciliation verifies they do
- Reconciliation frequency: run daily (batch) for financial accuracy, weekly for trend analysis. Some fintech systems run reconciliation every hour for high-value transactions
- What to do with mismatches: don't automatically "fix" them — log them, alert the team, investigate root cause. A mismatch might be a bug or it might be a legitimate edge case

**Frontend → Backend Translation**
- This feature is invisible to end users but essential to finance and support teams — a classic backend engineering contribution that has no UI equivalent

**Production Reality**
- "How do you verify your payment system is correct?" — most candidates say "we test it." Senior candidates describe reconciliation. This feature alone elevates your project above a standard checkout demo.

**Boss Fight** — seed one intentionally inconsistent scenario: an order with `status: PAID` but no `LedgerEntry` records. Run the reconciliation endpoint. Verify it appears in the `mismatches` array with a clear `MISSING_LEDGER_ENTRIES` mismatch type. Then explain in 2 sentences how this feature would be used by a finance team in a real company.

**Loot Unlocked**
- reconciliation mental model
- post-payment correctness thinking
- operations-aware engineering

**Checkpoint**
- [ ] reconciliation endpoint correctly identifies the seeded mismatch
- [ ] report includes totals: expected vs actual amounts
- [ ] you can explain why `status: PAID` is not the end of the story
- [ ] mismatch types are categorized, not just flagged as generic errors

**Cheat Sheet**
- reconciliation: compare internal state vs event log vs provider records
- mismatch categories: MISSING_PAYMENT, MISSING_LEDGER, AMOUNT_MISMATCH, STATUS_MISMATCH
- frequency: daily batch minimum, hourly for high-value transactions

---

## Day 33 — Search: PostgreSQL FTS + Trigram

**Main Quest** — give the catalog serious search capability without overengineering.

**Build Delta**
- enable PostgreSQL `pg_trgm` extension: add to migration `CREATE EXTENSION IF NOT EXISTS pg_trgm`
- add `tsvector` generated column on `Product` (name + description): `ALTER TABLE products ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')))`
- add GIN index on `search_vector`
- add trigram index on `name` for prefix matching: `CREATE INDEX ON products USING GIN (name gin_trgm_ops)`
- implement `GET /products?search=laptop` using `WHERE search_vector @@ plainto_tsquery('english', $1)` ranked by `ts_rank`
- add fallback: if FTS returns no results, try trigram similarity search with `name % $1`
- benchmark with 1000 seeded products, compare response times
- write `docs/architecture/search-choices.md` as a decision memo

**Theory**
- `ILIKE '%laptop%'` (naive search): scans every row, can't use B-tree indexes, O(n) — terrible at scale
- `tsvector` (Full-Text Search): PostgreSQL tokenizes text into lexemes (`running` → `run`), stores as a vector. `@@` operator checks match efficiently with GIN index. Supports: stemming, stop words, ranking by relevance
- Trigram search (`pg_trgm`): splits text into 3-character sequences (`lap`, `apt`, `pto`, `top`). Great for: prefix matching (`lap*`), typo tolerance (`labtop` ~= `laptop`), partial matching. Requires `gin_trgm_ops` GIN index
- GIN vs B-tree index: GIN (Generalized Inverted Index) is designed for composite values like arrays, tsvectors, and trigrams. B-tree is for scalar comparisons (=, <, >). Use GIN for search, B-tree for filters
- When Postgres search is enough: under 10 million rows with reasonable query complexity. When to consider Elasticsearch / Typesense: complex faceting, synonym management, multi-language ranking, sub-100ms at 100M+ rows

**Frontend → Backend Translation**
- Search boxes feel instant in UI with debouncing. The backend query is what determines whether results are actually relevant, not the UI

**Production Reality**
- Many mid-scale applications (under 5M products) run perfectly well with PostgreSQL FTS + trigram. Adding Elasticsearch too early is a common over-engineering mistake.

**Boss Fight** — write a short architectural decision record (ADR): "Why PostgreSQL FTS instead of Elasticsearch for Mercato Pay." Include: current scale suitability, operational cost avoided (no separate cluster), known limitations (language support, max scale), trigger condition for migrating to Elasticsearch.

**Loot Unlocked**
- PostgreSQL FTS implementation
- GIN index for search
- search architecture decision-making

**Checkpoint**
- [ ] `GET /products?search=laptop` uses FTS, not `ILIKE`
- [ ] GIN index exists and is used (verify with EXPLAIN)
- [ ] you can explain FTS vs trigram and when to use each
- [ ] ADR exists for the search technology choice

**Cheat Sheet**
- FTS: `to_tsvector('english', text)`, `@@`, `plainto_tsquery()`, GIN index
- trigram: `pg_trgm`, `%` operator, `gin_trgm_ops` index
- FTS good for: natural language, stemming, ranking. Trigram good for: prefix, typos, partial match
- migrate to Elasticsearch when: >10M rows, complex faceting, sub-100ms SLA at scale

---

## Day 34 — System Design I: Checkout, Idempotency, Webhooks

**Main Quest** — turn implemented code into explainable architecture.

**Build Delta**
- create `docs/system-design/checkout-service.md`
- diagram and document the complete flow: HTTP request → auth → cart load → checkout transaction → provider session creation → redirect → webhook → idempotency check → order update → BullMQ queue → job processing → SSE push
- identify and document: bottlenecks, failure points, consistency boundaries, scale limits
- document idempotency key usage: where generated (client), where stored (DB), when checked (before transaction)
- refactor one weak code path discovered during the design exercise

**Theory**
- System design structure: requirements → architecture diagram → hot path (happy case) → data model → scale risks → failure modes → trade-offs. This structure makes any design interview answer feel complete
- Bottlenecks in the checkout flow: DB transaction (holds locks for duration of transaction), stock decrement (hot path for popular items), idempotency key lookup (add index if not already indexed)
- Consistency boundaries: inside the checkout transaction = fully consistent. Between checkout and webhook = eventually consistent (there's a window where order is PENDING but payment has started). This is normal and expected

**Frontend → Backend Translation**
- Frontend architecture diagrams show component trees and data flow. Backend system design shows request flow, service dependencies, failure surfaces, and scaling points — same discipline, different focus

**Production Reality**
- A project becomes truly interview-ready when you can explain it at both code level AND architecture level, switching between them fluidly based on what the interviewer asks.

**Boss Fight** — present your checkout architecture aloud for 15 minutes without opening code. Use your `docs/system-design/checkout-service.md` as a reference. Record yourself or present to an imaginary interviewer. Every segment you can't explain clearly = improve the doc or the code until you can.

**Loot Unlocked**
- architecture narration skill
- payment flow abstraction
- system design interview readiness (payments domain)

**Checkpoint**
- [ ] complete checkout system design doc exists with diagram
- [ ] you can explain idempotency and webhook roles in 2 minutes without code
- [ ] at least one weakness was corrected after the design pass

**Cheat Sheet**
- design answer structure: requirements → architecture → hot path → data model → scale risks → failures → trade-offs
- checkout failure points: DB lock contention, provider timeout, webhook miss
- consistency: checkout transaction = strong, checkout→webhook = eventual

---

## Day 35 — System Design II + Week 5 Review

**Main Quest** — extend architecture coverage to catalog, caching, and jobs.

**Build Delta**
- create `docs/system-design/catalog-and-cache.md`: document Redis caching layer — key strategy, TTL choices, invalidation triggers, cache failure behavior
- create `docs/system-design/jobs-and-retries.md`: document BullMQ queue — job types, retry strategy, dead-letter handling, at-least-once semantics
- refactor one thing discovered during the write-up
- publish Sunday build-in-public post: "What makes this backend production-like?"

**Theory**
- Cache invalidation strategies:
  - TTL-based: simple, eventually consistent, allows stale data for TTL duration
  - Write-through: update cache on every write — always fresh but adds write latency
  - Cache-aside with explicit invalidation (what you built): invalidate on write, populate on miss — most flexible, most common
- Queue design considerations: concurrency (how many jobs run in parallel), job priority, rate limiting per job type, dead-letter monitoring, at-least-once → idempotent processor

**Boss Fight** — answer these three questions in writing: (1) What breaks first at 10x current traffic? (2) What would you cache next that isn't cached today? (3) What would you defer (not build) because it's premature optimization today?

**Loot Unlocked**
- cache strategy documentation
- queue design articulation
- week 5 architecture maturity

**Checkpoint**
- [ ] three system design docs exist and are interview-usable
- [ ] you can discuss cache invalidation and queue semantics without guesswork
- [ ] you have answers to the 10x traffic, next cache, and defer questions

**Cheat Sheet**
- cache strategies: TTL (simple), write-through (fresh), cache-aside (flexible)
- queue considerations: concurrency, priority, idempotent processors, dead-letter
- 10x traffic answer: always start with "the DB is usually the first bottleneck"

---

# WEEK 6 — Mercato Pay Frontend, Stripe, Admin Surfaces, Release

**Week theme:** surface the flagship system end-to-end and ship it as a strong portfolio artifact.

---

## Day 36 — Mercato Web Bootstrap

**Main Quest** — create a minimal but professional Next.js frontend shell.

**Build Delta**
- bootstrap `apps/mercato-web` with Next.js 15 App Router
- configure auth: session management compatible with your JWT/cookie strategy
- create layouts: `(public)` and `(dashboard)` route groups with protected route middleware
- create typed API client in `apps/mercato-web/src/lib/api-client.ts` — all backend calls go through here
- implement: login page, register page, dashboard shell with nav
- add env config: `NEXT_PUBLIC_API_URL`
- write `docs/architecture/mercato-web-shell.md`

**Theory**
- App Router concepts you actually need: layouts (persistent UI shell), route groups (organization without URL segments), Server Components (no client bundle, fetch on server), Client Components (`'use client'` — interactivity, browser APIs)
- Protected route middleware: `middleware.ts` at project root — checks session cookie, redirects to login if missing. Runs on the edge before any page renders
- Typed API client: `fetch` wrapper that handles auth headers, error parsing, TypeScript generics — `const product = await apiClient.get<Product>('/products/123')`

**Frontend → Backend Translation**
- This is your home turf. Move fast. But don't let UI polish steal hours from backend depth — this week is about demonstrating the system, not winning a design award.

**Production Reality**
- A minimal but working frontend multiplies the perceived value of your backend. Recruiters understand working products faster than README documentation.

**Boss Fight** — build the smallest shell that lets a reviewer: log in as a buyer, see the product catalog, and reach the dashboard. If you start working on animations or complex UI, stop and return to proving the backend works.

**Loot Unlocked**
- App Router fundamentals for backend engineers
- typed API client pattern
- protected route middleware

**Checkpoint**
- [ ] web app boots and successfully calls backend API
- [ ] auth flow works: login → session → protected dashboard
- [ ] TypeScript errors are zero

**Cheat Sheet**
- route groups: `(public)` and `(dashboard)` in app directory
- middleware: check cookie in `middleware.ts`, redirect to `/login` if absent
- API client: typed generic fetch wrapper with error handling

---

## Day 37 — Catalog and Seller Dashboard UI

**Main Quest** — surface the catalog and seller flows visually.

**Build Delta**
- create catalog page with: filter sidebar (category, price range), product grid, cursor-based infinite scroll
- create product detail page with: images, description, add-to-cart button
- create seller dashboard: list of seller's products, create/edit product form
- integrate file upload flow for product images (presigned URL)
- add loading and error states

**Theory**
- Backend-driven shapes: when your API returns a clean, well-typed response, frontend code becomes simple data display. When the API is inconsistent, frontend spends time normalizing
- Portfolio UI scope: the UI exists to demonstrate the system. Demonstrate the flows that prove backend correctness — auth, catalog filtering, seller ownership, checkout

**Boss Fight** — strict timebox: if UI work exceeds the plan, cut visual polish first. Keep only the flows that prove catalog and seller management end-to-end. The test: can a technical reviewer understand the full seller flow in 3 minutes of demo?

**Loot Unlocked**
- catalog UI with real backend integration
- seller CRUD demonstrated visually
- frontend/backend contract validation

**Checkpoint**
- [ ] catalog filtering and pagination works against live backend
- [ ] seller can create/edit products through UI
- [ ] scope stayed under control — no over-engineering

---

## Day 38 — Cart, Checkout, Order History UI

**Main Quest** — expose the commerce loop that proves the backend works.

**Build Delta**
- implement add-to-cart interactions with optimistic UI
- create cart page with item management
- implement checkout button with client-generated idempotency key
- create order history page with status display
- integrate SSE for real-time order status updates
- handle payment states: PENDING / PAID / FAILED with appropriate UI feedback

**Theory**
- Optimistic updates in payment flows: dangerous. Show pending state, not success — the backend (webhook) confirms success. Never show "Payment Successful" until the webhook confirms
- Client-generated idempotency key: generate UUID on checkout button click, store in React state, send with every retry. New checkout attempt = new UUID

**Boss Fight** — trigger checkout twice from the UI (double-click simulation). Verify backend idempotency prevents double order. Design the user-facing message that explains "Your order is processing" without causing confusion or panic.

**Loot Unlocked**
- complete buyer flow
- safe checkout UX thinking
- realtime status integration

**Checkpoint**
- [ ] cart → checkout → order history works end-to-end
- [ ] payment states are clearly communicated
- [ ] order status updates in real-time without page refresh

---

## Day 39 — Stripe Integration

**Main Quest** — replace the simulated payment provider with a real one.

**Build Delta**
- create Stripe test account
- implement `POST /api/v1/payments/checkout-session` — creates a Stripe Checkout Session with `metadata: { orderId, userId, idempotencyKey }`
- store `stripeSessionId` on the order record
- redirect frontend to Stripe-hosted checkout
- document provider mapping in `docs/architecture/stripe-mapping.md`

**Theory**
- Hosted checkout vs custom payment form: hosted checkout (Stripe Checkout page) handles PCI compliance, localization, card validation, and 3D Secure automatically. Custom form requires PCI DSS compliance. For portfolio projects and most startups: hosted checkout
- Metadata linking: store your `orderId` in Stripe session metadata so when the webhook arrives, you can map the Stripe event back to your internal order
- Provider IDs: always store `stripeSessionId` on your order. Without it, you can't investigate a payment issue in the Stripe dashboard

**Boss Fight** — define what your backend should trust at each stage: (1) before redirect (nothing — just created a session), (2) after redirect success URL is hit (nothing — redirect can be faked), (3) after `checkout.session.completed` webhook arrives (everything — this is the source of truth). Verify your code matches this model.

**Loot Unlocked**
- real payment provider integration
- Stripe Checkout session creation
- provider ID persistence

**Checkpoint**
- [ ] Stripe Checkout session creation works in test mode
- [ ] order stores `stripeSessionId`
- [ ] redirect flow reaches Stripe test checkout page

---

## Day 40 — Stripe Webhooks Production-Style

**Main Quest** — converge Stripe's truth back into your system safely.

**Build Delta**
- configure Stripe webhook endpoint with raw body handling (already built for simulated webhooks)
- use `stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)` for verification
- handle core events: `checkout.session.completed`, `payment_intent.payment_failed`
- look up internal order via `metadata.orderId` from the event
- update order status, create payment record, create ledger entries — all in one transaction
- store `stripeEventId` in `ProcessedWebhookEvent` for dedupe
- queue notifications via BullMQ

**Theory**
- `stripe.webhooks.constructEvent`: verifies the signature AND parses the JSON in one call. Never parse the JSON body before calling this — you'd break signature verification
- Stripe retries: if your webhook returns 4xx or 5xx, Stripe retries with exponential backoff for up to 3 days. Your handler must be idempotent — Stripe WILL retry
- Refetch-full-state vs trust-event-payload: some teams use the Stripe event data directly. Others fetch the full object from Stripe API to get the freshest state. For checkout, trust the event. For sensitive financial data, consider refetching

**Boss Fight** — send the same Stripe webhook event twice using Stripe CLI (`stripe events resend`). Verify order state is correct and unchanged after the second delivery. Then write how you would debug "customer charged, order still pending" — specific log lines, DB queries, Stripe dashboard steps.

**Loot Unlocked**
- production-style Stripe webhook handling
- event idempotency with real Stripe event IDs
- payment state convergence

**Checkpoint**
- [ ] Stripe signature verification works with raw body
- [ ] duplicate Stripe events are safely ignored
- [ ] order/payment/ledger update happens atomically on webhook

---

## Day 41 — Admin and Ops Surface

**Main Quest** — make the project explorable for technical reviewers and useful for incident-style questions.

**Build Delta**
- build admin pages in the web app:
  - `GET /admin/orders` — recent orders with status, filter by status and date
  - `GET /admin/webhook-events` — recent processed webhook events with event type
  - `GET /admin/jobs/failed` — failed BullMQ jobs with error detail and retry option
  - `GET /admin/reconciliation` — reconciliation report from Day 32
- add admin role guard to all admin routes
- add cache stats endpoint: `GET /admin/cache/stats` — hit/miss ratio from structured logs

**Theory**
- Ops tooling as product engineering: admin surfaces are what turn a demo project into something that looks like a real system. Finance teams use reconciliation. Support uses order lookup. Ops uses failed job investigation.
- Why admin visibility impresses interviewers: it shows you think about operating the system, not just building it. Most portfolio projects stop at "it works." Yours shows "it can be operated."

**Boss Fight** — pick one common production incident: "Customer reports order stuck in PAYMENT_PENDING for 24 hours." Use ONLY your admin surface (no raw DB access) to: (1) find the order, (2) find the related webhook event (or lack thereof), (3) find any failed jobs, (4) form a hypothesis. Document the investigation steps.

**Loot Unlocked**
- ops surface design
- incident-investigation workflow
- portfolio differentiation

**Checkpoint**
- [ ] admin pages exist and are access-controlled
- [ ] failed jobs are visible and can be retried from UI
- [ ] you can use the admin surface to narrate an incident investigation

---

## Day 42 — Hardening Pass

**Main Quest** — polish the backend where it matters most before release.

**Build Delta**
- implement graceful shutdown: wait for in-flight requests and active BullMQ jobs to complete before exit
- make `/ready` check real dependencies (Prisma connection, Redis ping) with timeouts
- audit env defaults — remove any `|| 'unsafe-default'` values for security-critical vars
- audit retry handlers and job processors for silent failure (swallowed errors without logging)
- improve README: setup, env vars table, architecture overview, known limitations
- write ADRs for top 5 architecture decisions: auth token storage, idempotency strategy, cache invalidation, job queue choice, search approach

**Theory**
- Graceful shutdown: on SIGTERM, stop accepting new requests, wait for current requests to finish (with a timeout), close DB connections, drain queue workers. Without it: in-flight requests fail, DB connections are orphaned, jobs are abandoned mid-processing
- ADRs (Architecture Decision Records): short documents recording why a technical decision was made. Format: Context → Decision → Consequences. Value: future engineers (including you in 6 months) understand WHY, not just WHAT

**Boss Fight** — write a pre-release checklist and run it honestly against your codebase. Fix anything that fails or label it explicitly as a known limitation. The checklist must cover: auth security, payment idempotency, error handling coverage, DB query performance, graceful shutdown, documentation completeness.

**Loot Unlocked**
- graceful shutdown implementation
- ADR writing habit
- honest pre-release audit

**Checkpoint**
- [ ] SIGTERM causes graceful shutdown (no lost requests)
- [ ] `/ready` performs real dependency checks
- [ ] 5 ADRs written and committed
- [ ] known limitations are documented honestly

---

## Day 43 — Mercato Pay Release Day

**Main Quest** — ship the flagship project as a portfolio-grade artifact.

**Build Delta**
- final deployment: ensure web + API are live with public URLs
- record 5-minute Loom: intro (30s) → architecture overview (90s) → auth + checkout demo (90s) → admin surface + reconciliation (60s) → "what I'd build next" (30s)
- finalize README: architecture diagram, feature list, 5 key design decisions, known limitations, live URLs, setup instructions
- finalize ADRs
- take screenshots for portfolio site
- write release build-in-public post

**Boss Fight** — watch your own Loom recording. Find every moment where your explanation was vague or unconvincing. Fix: either improve the explanation or improve the code/docs so the explanation becomes easy. The test: can you talk about auth, payments, caching, jobs, and failures for 5 minutes without sounding like you're reading a tutorial?

**Loot Unlocked**
- released flagship portfolio project
- architecture storytelling
- technical demo skill

**Checkpoint**
- [ ] live API URL works
- [ ] live web URL works
- [ ] Loom walkthrough is under 6 minutes and clear
- [ ] README + ADRs are complete
- [ ] you can present the project confidently without opening code

---

# WEEK 7 — AI Invoice SaaS Sprint

**Week theme:** build and ship a smaller but modern AI/SaaS project fast, demonstrating product range and AI integration capability.

---

## Day 44 — AI Invoice SaaS Design Sprint

**Main Quest** — scope the second project before AI scope explodes.

**Build Delta**
- write one-page product brief in `docs/p2-brief.md`: user problem, core features (3 max), non-goals (minimum 3)
- bootstrap `apps/invoice-saas` with Next.js 15 App Router
- define entities: `User`, `Organization`, `Invoice`, `ExtractionResult`
- decide deployment target (Vercel) and env strategy from day 1
- create `docs/architecture/p2-brief.md`

**Theory**
- Why the second project should CONTRAST with P1: Mercato Pay shows Node.js backend depth, NestJS, complex state machines, ACID transactions. Invoice SaaS shows: AI integration, fast shipping, Next.js full-stack, Drizzle (lighter ORM), Better Auth (managed auth). Different technical decisions for different problem domains = engineering judgment
- AI product scope discipline: AI features often expand beyond control. Constrain to: one input type (PDF invoice), one output (structured JSON), one action (human-in-the-loop edit). Ship that. Then expand if time allows

**Boss Fight** — write down three tempting features you refuse to build in P2 (multi-file batch processing, real-time AI streaming, custom model fine-tuning). These are your "non-goals." Pin them to the top of `docs/p2-brief.md` and keep them visible throughout the sprint.

**Loot Unlocked**
- AI project scoping discipline
- second portfolio project positioning
- contrast strategy with P1

**Checkpoint**
- [ ] product brief exists with clear non-goals
- [ ] Next.js app bootstrapped
- [ ] entity model is simple and defensible

---

## Day 45 — Auth, Schema, Dashboard Shell for AI Invoice SaaS

**Main Quest** — create the SaaS skeleton fast and cleanly.

**Build Delta**
- configure Better Auth: `better-auth` library — email/password provider
- set up Drizzle ORM with PostgreSQL (Neon or Supabase for managed DB)
- define Drizzle schema: `users`, `organizations`, `invoices`, `extraction_results`
- create basic dashboard layout with shadcn/ui Sidebar and Header
- implement invoices list page (empty state with upload CTA)
- write `docs/architecture/p2-auth-and-data.md` explaining why you chose Better Auth + Drizzle instead of custom JWT + Prisma

**Theory**
- Better Auth vs custom JWT: for a fast-shipped SaaS where auth is not the product, Better Auth handles session management, password hashing, and CSRF protection out of the box. Custom JWT (like Mercato Pay) is valuable when you need deep control (token families, custom refresh logic)
- Drizzle vs Prisma: Drizzle is lighter, closer to SQL, better TypeScript inference for complex queries. Prisma has a better migration story and more abstractions. Neither is universally better — the choice depends on context
- Lightweight SaaS tenancy: `Organization` is a tenant. Every `Invoice` belongs to an `Organization`. Every `User` belongs to an `Organization`. All queries must filter by `organizationId` — enforced at the service layer

**Boss Fight** — write a short comparison in `docs/architecture/p2-auth-and-data.md`: "Why P1 needed custom auth depth but P2 can responsibly use Better Auth." Explain what Mercato Pay's auth complexity was justified by (token family reuse detection, multi-session management) and why those aren't needed here.

**Loot Unlocked**
- fast SaaS skeleton
- Better Auth vs custom JWT trade-off reasoning
- Drizzle fundamentals

**Checkpoint**
- [ ] login/signup works with Better Auth
- [ ] dashboard shell renders with sidebar nav
- [ ] empty invoices list page exists

---

## Day 46 — Invoice Upload and AI Extraction

**Main Quest** — make the core AI feature work end-to-end.

**Build Delta**
- create `POST /api/invoices/upload` Route Handler — accept PDF upload, store in Vercel Blob or similar
- create `POST /api/invoices/:id/extract` Route Handler — send PDF to Claude / GPT with structured extraction prompt
- define extraction schema: `{ vendor, date, totalAmount, currency, lineItems: [{ description, quantity, unitPrice, total }] }`
- prompt engineering: "Extract invoice data from this PDF. Return ONLY valid JSON matching this schema: {...}. If a field is not found, use null."
- store `ExtractionResult` in DB with the raw JSON and a `status: PENDING | EXTRACTED | REVIEWED`
- handle AI API errors: timeout, rate limit, invalid JSON response

**Theory**
- Structured output prompting: instruct the model to return ONLY JSON with no preamble or explanation. Parse with `JSON.parse()` — wrap in try/catch, retry on parse failure
- AI extraction confidence: AI extraction is not 100% accurate. The system must support human correction (next day). Never trust AI output as ground truth without a review step
- Vercel AI SDK: `generateObject()` with a Zod schema — the SDK handles structured output prompting and validation automatically. More reliable than manual JSON parsing

**Boss Fight** — upload a real invoice PDF. Get the AI extraction result. Intentionally choose a field that the AI gets wrong. Verify you can identify the error in the UI. This is why the human-in-the-loop edit step exists — implement the data flow even if the UI is minimal.

**Loot Unlocked**
- AI PDF extraction pattern
- structured output prompting
- error handling for AI API responses

**Checkpoint**
- [ ] PDF upload stores file
- [ ] AI extraction returns structured JSON
- [ ] extraction result stored in DB with status field
- [ ] parse failure is handled gracefully (retry or error state)

---

## Day 47 — Human-in-the-Loop Invoice Review

**Main Quest** — make AI output editable and trustworthy.

**Build Delta**
- create invoice review page: display extracted fields in editable form
- implement `PATCH /api/invoices/:id/extraction` — update specific fields, mark as `REVIEWED`
- show AI confidence indicators if available (or field-level edit tracking)
- add `reviewedAt` and `reviewedBy` to `ExtractionResult`
- implement `POST /api/invoices/:id/finalize` — marks invoice as finalized, locks editing

**Theory**
- Human-in-the-loop: AI extracts (fast, approximate), human verifies and corrects (slower, accurate). The product value is reducing human work from "type everything" to "verify and fix errors"
- Edit tracking: knowing which fields the human changed helps improve the extraction prompt over time. Store `corrections: { field, originalValue, correctedValue }[]`

**Boss Fight** — extract an invoice where the AI gets the total amount wrong. Correct it in the UI. Finalize. Verify the corrected value is stored and the original AI value is preserved for analysis. Explain in 3 sentences why storing both the AI value and the human correction is better than overwriting.

**Loot Unlocked**
- human-in-the-loop workflow design
- AI output audit trail
- invoice finalization state machine

**Checkpoint**
- [ ] extracted fields are editable in UI
- [ ] corrections are stored alongside original AI values
- [ ] finalized invoices are locked from editing

---

## Day 48 — Stripe Subscription for AI Invoice SaaS

**Main Quest** — add the monetization layer that makes P2 look like a real SaaS.

**Build Delta**
- create Stripe subscription products: Free tier (5 invoices/month), Pro tier (unlimited)
- implement `POST /api/stripe/create-checkout-session` — creates Stripe subscription checkout
- implement `POST /api/stripe/webhooks` — handle `customer.subscription.created`, `invoice.payment_succeeded`, `customer.subscription.deleted`
- store subscription status on `Organization`: `plan`, `stripeCustomerId`, `stripeSubscriptionId`, `currentPeriodEnd`
- implement usage gating: free tier limit enforced in upload endpoint
- use the same Stripe webhook patterns from P1 (idempotency, signature verification)

**Theory**
- Subscription webhooks are the source of truth for subscription status — never trust the redirect. `customer.subscription.created` = plan is active, `customer.subscription.deleted` = plan cancelled
- Usage gating: `if (org.plan === 'FREE' && org.invoicesThisMonth >= 5) throw new ForbiddenError()`

**Boss Fight** — use Stripe CLI to simulate a subscription cancellation webhook. Verify the organization plan is downgraded and the free tier limit is now enforced on the next upload attempt.

**Loot Unlocked**
- Stripe subscription integration
- webhook-driven subscription state
- usage gating pattern

**Checkpoint**
- [ ] Stripe subscription checkout works in test mode
- [ ] subscription status updates via webhook
- [ ] free tier limit is enforced

---

## Day 49 — Semantic Invoice Search with pgvector

**Main Quest** — add AI-powered search that demonstrates modern retrieval techniques.

**Build Delta**
- enable `pgvector` extension in PostgreSQL: `CREATE EXTENSION IF NOT EXISTS vector`
- add `embedding vector(1536)` column to `invoices` table (or `extraction_results`)
- on invoice finalization: generate embedding from extracted text using OpenAI `text-embedding-3-small` or Claude equivalent
- store embedding in DB
- implement `GET /api/invoices/search?q=office+supplies` — embed the query, search by cosine similarity: `ORDER BY embedding <=> query_embedding LIMIT 10`
- add HNSW index for efficient similarity search: `CREATE INDEX ON invoices USING hnsw (embedding vector_cosine_ops)`

**Theory**
- Vector embeddings: text is converted to a high-dimensional vector (array of floats) that encodes semantic meaning. "Office supplies" and "stationery" have similar vectors even though no words match
- `pgvector` operators: `<=>` (cosine distance, lower = more similar), `<->` (L2 distance), `<#>` (inner product). Use `<=>` for normalized text embeddings
- HNSW index: Hierarchical Navigable Small World — approximate nearest neighbor search. Much faster than exact search at scale. `ORDER BY embedding <=> $1 LIMIT 10` with HNSW = milliseconds instead of seconds on large tables
- When to use vector search vs FTS: vector search finds semantically similar content even with different words. FTS finds exact word matches with stemming. Combine both for best results

**Frontend → Backend Translation**
- This feature showcases cutting-edge backend capability in a way that's immediately understandable to product people: "search by meaning, not just keywords"

**Boss Fight** — search for "stationary" (misspelling) and verify invoices with "stationery" appear in results. Then search for "office equipment" and verify invoices for laptops and monitors appear even though those words don't appear in the query. Explain why this works.

**Loot Unlocked**
- pgvector implementation
- semantic search vs FTS distinction
- HNSW index for performance

**Checkpoint**
- [ ] embeddings stored for finalized invoices
- [ ] semantic search returns relevant results for conceptually similar queries
- [ ] HNSW index exists and improves query performance

---

## Day 50 — AI Invoice SaaS Polish and Deployment

**Main Quest** — ship P2 with live URL and working demo.

**Build Delta**
- add empty states and loading skeletons for all pages
- add error boundaries with user-friendly messages
- configure Vercel deployment with env vars
- deploy to Vercel — verify auth, upload, extraction, search work in production
- add database (Neon/Supabase) and Redis (Upstash) production connections
- write `docs/architecture/p2-deployment.md`

**Boss Fight** — do a complete fresh-user flow in production: sign up as a new user, upload an invoice PDF, review the AI extraction, finalize it, search for it by meaning. Fix any production-only issues. The test: this complete flow must work without any local dependencies.

**Loot Unlocked**
- full SaaS deployment
- production environment discipline
- end-to-end AI feature in production

**Checkpoint**
- [ ] P2 is live with public URL
- [ ] complete flow works in production
- [ ] README explains the product and how to try it

---

## Day 51 — P2 Loom, README, and Portfolio Prep

**Main Quest** — make P2 presentable and tell its story well.

**Build Delta**
- record 3-minute Loom: product problem (30s) → upload + AI extraction demo (60s) → semantic search demo (30s) → Stripe subscription flow (30s) → tech choices (30s)
- write README: product description, tech stack, why each technology was chosen (especially "why Drizzle vs Prisma", "why Better Auth vs custom JWT"), live demo link, setup instructions
- create 2-3 portfolio-ready screenshots
- add P2 to portfolio site

**Boss Fight** — play the Loom back. Find every moment where you said "basically" or "kind of" — these signal weak explanations. Fix either the explanation or the code until you can be precise.

**Checkpoint**
- [ ] Loom is under 4 minutes and clear
- [ ] README answers: what is it, why this tech, how to try it
- [ ] screenshots make the product immediately understandable

---

## Day 52 — Week 7 Review and Both Projects Side-by-Side

**Main Quest** — consolidate both projects and prepare your contrast narrative.

**Build Delta**
- write `docs/portfolio/project-contrast.md`: P1 vs P2 comparison across: auth approach, ORM choice, deployment, AI vs no AI, scale target, time to ship
- answer 10 interview questions about P2 aloud
- identify your 3 weakest technical explanations across both projects and improve them
- update portfolio site with both projects and the contrast story

**Theory**
- Portfolio contrast narrative: "I built P1 with full custom auth and NestJS to demonstrate backend depth. I built P2 with Better Auth and Drizzle to demonstrate judgment — choosing simpler tools when the domain doesn't require complexity. Both are deliberate choices, not random."

**Boss Fight** — answer this question in 2 minutes: "You built two projects with different stacks. Which stack would you use for a new project and why?" — the answer should demonstrate engineering judgment, not preference.

**Loot Unlocked**
- portfolio contrast narrative
- engineering judgment articulation
- two-project portfolio complete

**Checkpoint**
- [ ] project contrast document exists
- [ ] you can explain each tech choice in both projects
- [ ] portfolio site shows both projects clearly

---

# WEEK 8 — Interview Depth: System Design, Mock Interviews, Story Polish

**Week theme:** practice and sharpen. The goal is not to learn new things — it's to articulate what you built at senior level.

---

## Day 53 — Backend Interview Q&A Intensive

**Main Quest** — answer 25 backend interview questions at senior level.

**Build Delta**
- answer aloud (or write) 25 questions across: Node.js runtime, PostgreSQL + Prisma, auth and security, Redis, BullMQ, NestJS, system design basics
- for each answer: check it against your Mercato Pay code — is your answer backed by something you actually built?
- identify weak answers: mark them for tomorrow's revision
- add weak-area concepts to Anki

**Theory**
- Senior signal in interview answers: specific, from experience ("in Mercato Pay we..."), includes trade-offs ("we chose X because of Y, the downside is Z"), acknowledges production complexity ("this seems simple but breaks when...")
- Weak signal: generic definitions without specifics, inability to give an example from your own project, can't explain trade-offs

**Question list to answer:**
1. Explain the Node.js event loop. What's the difference between microtasks and macrotasks?
2. What is the difference between `/health` and `/ready` endpoints?
3. How does ACID apply to the Mercato Pay checkout flow?
4. What is the N+1 query problem? Show an example from your project.
5. How does cursor pagination differ from offset pagination?
6. Explain JWT access token vs refresh token. Why are two tokens needed?
7. How do you store refresh tokens securely?
8. What is refresh token rotation? What is reuse detection?
9. How does HMAC webhook signature verification work?
10. Why is webhook handler idempotency non-negotiable?
11. What is the cache-aside pattern? What are its trade-offs?
12. How do you choose cache TTL values?
13. What is BullMQ? Why move side effects to a queue?
14. What does "at-least-once delivery" mean and how do you handle it?
15. Explain NestJS modules, providers, controllers, and guards.
16. What is the difference between a Guard and Middleware in NestJS?
17. What is RBAC? How is it different from record-level authorization?
18. What is idempotency? Give a specific example from Mercato Pay.
19. How does Prisma handle transactions? What is an interactive transaction?
20. What is the difference between `prisma migrate dev` and `prisma migrate deploy`?
21. Explain pgvector. What kind of search does it enable?
22. What is the difference between FTS and vector/semantic search?
23. How does your reconciliation report work? Why does it exist?
24. What happens in your system if the payment webhook is never received?
25. What would break first in Mercato Pay at 10x traffic?

**Loot Unlocked**
- 25 interview answers practiced
- gap identification
- senior framing habit

**Checkpoint**
- [ ] 25 questions answered
- [ ] weak answers are documented and scheduled for revision
- [ ] every answer references specific code from your projects

---

## Day 54 — System Design Mock: Design a Payment System

**Main Quest** — practice the full system design interview format.

**Build Delta**
- run a 45-minute system design session: "Design a payment system supporting marketplace payments with idempotent checkout, webhook handling, and background jobs"
- follow the structure: requirements → high-level architecture → API design → data model → scaling considerations → failure modes → trade-offs
- write up your design in `docs/system-design/payment-system-design.md`
- compare your design to what you built in Mercato Pay — what's different at 1000x scale?

**Theory**
- System design answer structure: requirements (5 min) → architecture (10 min) → hot path deep dive (10 min) → data model (5 min) → scale risks (5 min) → failure modes (5 min) → trade-offs (5 min)
- At 1000x scale: single DB becomes a read replica setup, Redis becomes a cluster, BullMQ needs multiple workers with concurrency, webhook endpoint needs rate limiting and a queue buffer

**Boss Fight** — present your system design aloud for 30 minutes with no notes. Record it. Watch it back. Every moment of hesitation or vagueness identifies a gap to fix.

**Loot Unlocked**
- system design format practiced
- 1000x scale reasoning
- interview stamina

**Checkpoint**
- [ ] 45-minute system design session completed
- [ ] design document written
- [ ] you can explain the design without notes for 20+ minutes

---

## Day 55 — Mock Interview: Auth and Security

**Main Quest** — practice the hardest topic at senior level.

**Build Delta**
- run a 30-minute mock interview focused on auth and security
- answer these questions at senior level: refresh token rotation, token family reuse detection, HMAC webhook verification, RBAC vs record-level authorization, mass assignment, CORS, rate limiting
- for each answer: grade yourself WEAK / ACCEPTABLE / STRONG / SENIOR-LEVEL
- rewrite every WEAK answer to STRONG before end of day

**Boss Fight** — answer this question cold: "A user reports they were logged out of all their devices unexpectedly. Walk me through how you'd investigate this in your system, what logs you'd look at, and what the likely causes are." This is a real incident investigation interview question.

**Checkpoint**
- [ ] all auth/security questions answered at ACCEPTABLE or above
- [ ] WEAK answers rewritten to STRONG
- [ ] incident investigation answer is clear and specific

---

## Day 56 — Mock Interview: NestJS and Architecture

**Main Quest** — practice framework and architecture questions at senior level.

**Build Delta**
- answer NestJS-specific questions: module system, DI container, guards vs middleware vs interceptors, pipes, exception filters, testing strategy
- answer architecture questions: why NestJS, when not NestJS, how to structure a large NestJS codebase, transaction handling in NestJS services
- record one 15-minute architecture explanation of Mercato Pay — as if presenting to a technical interviewer

**Boss Fight** — explain the NestJS request pipeline from `HTTP request arrives` to `response sent` in under 3 minutes, covering every layer (middleware, guard, interceptor, pipe, controller, interceptor again, exception filter). No code. Just a clear verbal explanation.

**Checkpoint**
- [ ] NestJS pipeline explanation is clear and under 3 minutes
- [ ] you can explain every DI concept without reading docs
- [ ] architecture presentation recording exists and is watch-able

---

# WEEK 9 — Offer Activation (Days 57–60)

**Week theme:** packaging, applications, and market launch. The sprint ends only when real applications are sent.

---

## Day 57 — Portfolio Site

**Main Quest** — create one place where your transition story makes immediate sense.

**Build Delta**
- create or update personal portfolio site
- hero section: "Senior fullstack engineer. TypeScript, NestJS, PostgreSQL, React. 7 years frontend depth, backend systems built in production."
- add two project cards: Mercato Pay (marketplace + payments) and AI Invoice SaaS
- each project card: description, tech stack, live demo link, GitHub link, Loom link
- add short "what I built in 60 days" narrative section
- deploy to Vercel or Netlify

**Boss Fight** — show your portfolio to someone who doesn't know you technically. Ask: "In 15 seconds, what do you think I do and what's my strongest skill?" If they can't answer clearly, rewrite the hero and project descriptions until they can.

**Checkpoint**
- [ ] portfolio site is live
- [ ] hero section explains the transition in one sentence
- [ ] both projects are clearly linked and accessible
- [ ] a stranger understands your profile in under 15 seconds

---

## Day 58 — CV, LinkedIn, and Project Bullets

**Main Quest** — turn shipped work into hiring-language.

**Build Delta**
- update resume summary: "Senior fullstack engineer with 7 years React/TypeScript depth and Node.js, NestJS, PostgreSQL, Redis backend experience. Built production-like marketplace and AI SaaS projects."
- write 3–5 strong bullets for each project (impact + technical specifics)
- update LinkedIn headline: "Senior Fullstack Engineer | React · NestJS · PostgreSQL · Payments"
- update LinkedIn About section with transition narrative
- add live demo links and GitHub to LinkedIn featured section
- write `docs/interview-notes/project-bullets.md` with polished bullet versions

**Theory**
- Strong bullet structure: verb + what + technical specifics + outcome. "Implemented idempotent checkout with PostgreSQL transactions and Stripe webhook verification, eliminating duplicate order creation under network retries."
- Weak bullet (avoid): "Built an e-commerce project with Stripe." No specifics. No outcome. No signal.

**Boss Fight** — rewrite this weak bullet three ways: "Added Redis caching to the product catalog." Version 1: outcome-focused. Version 2: technical-depth-focused. Version 3: scale/impact-focused. Keep the best version.

**Checkpoint**
- [ ] resume updated with fullstack framing
- [ ] each project has 3–5 specific, strong bullets
- [ ] LinkedIn headline and about section updated

---

## Day 59 — Offer Drill Day

**Main Quest** — run the full interview loop before the market does.

**Build Delta**
- run 90-second intro (record it)
- run 5-minute Mercato Pay technical walkthrough (record it)
- run 3-minute AI Invoice SaaS walkthrough (record it)
- answer 10 rapid-fire backend questions
- do a 20-minute system design answer: "Design a notification system"
- write down the 3 moments where you sounded least senior
- fix the underlying explanation or concept for each

**Boss Fight** — after the full drill, identify the one question where your answer was clearly below senior level. Write the senior-level answer. Rehearse it until you can deliver it naturally.

**Checkpoint**
- [ ] 90-second intro sounds natural and confident
- [ ] Mercato Pay walkthrough demonstrates architecture, not just features
- [ ] at least 3 weak moments identified and improved

---

## Day 60 — Launch Day: Applications and Activation

**Main Quest** — end the sprint by entering the market immediately.

**Build Delta**
- final smoke-test both projects (live URLs)
- finalize portfolio: screenshots, resume PDF, LinkedIn, Loom links
- send 10 targeted applications to specific companies (not random spray)
- send 5 recruiter or hiring-manager messages with personalized context
- publish final build-in-public post: 60-day sprint summary with architecture insights
- create 30-day follow-up tracker: interview pipeline, coding drill schedule, concept review

**Theory**
- Application quality > quantity: one application personalized to the company's tech stack and domain beats ten generic applications
- The sprint is incomplete until the market sees it — knowledge without market activation is a hobby, not a transition

**Boss Fight** — before sending each application, decide: which of your two projects is the better lead story for this company, and why? Personalize the intro accordingly. If you're applying to a fintech company — Mercato Pay leads. If applying to an AI/SaaS company — Invoice SaaS leads.

**Checkpoint**
- [ ] 10 targeted applications sent
- [ ] 5 recruiter messages sent
- [ ] final build-in-public post published
- [ ] 30-day follow-up tracker created

---

## Mandatory Final Deliverables

### Project 1 — Mercato Pay Pro
- live API URL
- live web URL
- README with architecture diagram, 5 ADRs, known limitations
- 5-minute Loom walkthrough
- core tests passing in CI
- visible proof of auth, checkout, webhooks, cache, jobs, reconciliation, admin surface

### Project 2 — AI Invoice SaaS
- live app URL
- AI extraction working end-to-end
- semantic search working
- Stripe subscription flow working in test mode
- README: product description + tech choices rationale
- 3-minute Loom demo

### Job Search Materials
- updated CV with fullstack framing
- updated LinkedIn profile
- portfolio site with both projects
- two project briefs with contrast narrative
- rapid-fire interview notes
- at least 10 targeted applications sent

---

## Final Self-Assessment

Answer YES honestly to each before declaring the sprint complete:

1. Can I explain access token vs refresh token rotation from memory?
2. Can I trace a full payment flow: button click → checkout transaction → Stripe → webhook → order update → BullMQ job?
3. Can I justify my PostgreSQL schema and at least 3 index choices?
4. Can I explain why Redis caching helps and what staleness trade-off it introduces?
5. Can I explain BullMQ retries and why I moved side effects off the request path?
6. Can I trace a request through the NestJS pipeline (middleware → guard → pipe → handler → filter) without reading code?
7. Can I explain why webhook handlers must be idempotent?
8. Can I describe at least one failure scenario and how my system degrades or recovers?
9. Can I talk for 5 minutes about Mercato Pay architecture with confidence?
10. Can I talk for 3 minutes about AI Invoice SaaS and defend my stack choices?
11. Can I answer at least 25 backend interview questions crisply?
12. Can I show live URLs and code to prove the transition is real?
