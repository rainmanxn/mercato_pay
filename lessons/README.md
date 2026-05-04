# Lessons Authoring Rules

`CURRICULUM.md` v3 is the source of truth for lesson content. Use this file as the local guardrail when creating or updating files under `lessons/`.

## Program Shape

- The program is 60 numbered days plus 4 mandatory production deep-dives: Day 11.5, Day 24.5, Day 33.5, Day 41.5.
- Progress labels must use the 60-day program length, not 56 days.
- The current repository is `mercato_pay`; do not tell the student to create a separate `offer-60/` workspace.

## Build Delta Discipline

Every lesson task must trace back to the day's Build Delta in `CURRICULUM.md`.

If a task adds something useful but not required by the canonical Build Delta, mark it explicitly:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

This keeps the curriculum honest: the student can distinguish mandatory work from local project improvements.

## Current Repo Adapter

For this repository:

- use `pnpm`;
- use Biome, not ESLint or Prettier;
- use Express v5 until the explicit NestJS migration on Day 15;
- use Prisma 7 for Day 3+ database work;
- keep code paths under `apps/mercato-api`, `apps/mercato-web`, `packages/shared`, and `docs`.

## Express Typing Pattern

For Express feature modules in this repository:

- keep feature-scoped HTTP types in `apps/mercato-api/src/modules/<feature>/<feature>.types.ts`;
- use `RequestHandler<Params, ResBody, ReqBody, ReqQuery>` for controller handlers instead of inline `req: Request<...>`;
- import ready-made feature types into controllers; do not repeat `{ id: string }` inline across files;
- when Zod schemas are added later, infer the exported types from schemas instead of duplicating them manually.

Example:

```ts
// products.types.ts
export type ProductByIdParams = { id: string };

// products.controller.ts
export const handleGetProductById: RequestHandler<ProductByIdParams> = async (
  req,
  res,
) => {
  // ...
};
```

## Prisma 7 Pattern

For PostgreSQL in Prisma 7:

- install `@prisma/adapter-pg` and `pg` with `@prisma/client` and `prisma`;
- do not use bare `new PrismaClient()` in this repository;
- create the client through a small adapter-based helper, then reuse it in runtime code and seed scripts;
- configure seed in `prisma.config.ts` via `migrations.seed`.

## Day 4+ Production Standard

From Day 4 onward, lesson tasks must include the production rubric from `CURRICULUM.md`:

- correctness invariant and test evidence;
- security and authorization impact;
- reliability behavior under slow/down dependencies;
- observability: logs, metrics, traces, request IDs, alerts;
- operations: deploy, rollback, migration, smoke test, debug path;
- performance target and measurement;
- interview evidence: code, ADR, runbook, metric, or demo proof.

Also apply relevant cross-cutting invariants: RFC 7807 errors, timeouts, state machines, outbox, locks, cache consistency, data classification, audit logs, timezone discipline, migration safety, retry budgets, degradation strategy, and SLOs.

## Production Hardening Invariants

The following rules are **permanent project-level invariants**, established after the Day 4 production audit. Every lesson task and implementation must respect them. They are documented in full in `docs/architecture/production-hardening.md` and `docs/architecture/api-contract.md`.

### Validated Params Rule
Controllers always read from `res.locals.validated` — never from `req.params`, `req.query`, or `req.body` directly. Reading raw values bypasses Zod validation.

### Public Select Rule
Services never return raw Prisma models. Every entity fetch uses an explicit `select` object + a mapper function. This prevents FK columns (`sellerId`, `categoryId`) from appearing in API responses.

File naming convention:
```
<feature>.select.ts   — defines the Prisma select object and its inferred type
<feature>.mapper.ts   — converts DB types to API types (Date → ISO string, etc.)
```

### Response Envelope Rule
Every handler returns the same envelope. No exceptions:
```json
{
  "apiVersion": "v1",
  "data": ...,
  "error": null,
  "requestId": "uuid"
}
```

### Request ID Rule
`x-request-id` from the client is accepted only if it is a valid UUID. Otherwise a new UUID is generated. Arbitrary strings must not flow into logs.

### JSON Body Limit
`express.json({ limit: '256kb' })` is the enforced limit. Do not remove or increase without explicit justification.

### 404 Catch-all Rule
`notFoundMiddleware` must remain registered before `errorMiddleware` in `app.ts`. Unknown routes return JSON, not HTML.

### Error Logging Rule
`AppError` 4xx → logged at `warn`. `AppError` 5xx → logged at `error`. Unhandled errors → logged with `err:` key (Pino stack trace serialization).

### Index Rule
When a new sort key is added to a paginated endpoint, a matching composite index `(sortColumn, createdAt, id)` must be added to the Prisma schema and a migration must be created **before** the sort key is exposed.

---

## Task Files vs Full Lessons

Current files like `lessons/day_3/task_1.md` are implementation task notes, not full standalone lessons. Full lesson pages must follow the complete section order from `CURRICULUM.md`: Main Quest, Build Delta, Theory, Frontend to Backend Translation, Production Reality, Tricky Points, Practical Tasks, Boss Fight, Interview Q&A, Loot, Checkpoint, Cheat Sheet.
