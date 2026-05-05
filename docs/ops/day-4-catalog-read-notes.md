# Day 4 Catalog Read Notes

## Local Architecture Enhancement

`PROJECT_STATE.md` notes that the API test harness was not wired yet.

For Day 4 Task 6, the repository now includes a minimal Vitest + Supertest
integration setup under `apps/mercato-api/`.

This is a local architecture enhancement that supports the canonical Day 4
quality evidence, but it is not itself part of the canonical Build Delta in
`CURRICULUM.md v3`.

## Deleted Products Carry-Forward

Curriculum audit mentions the case `deleted products excluded`.

That behavior is **not** implemented in Day 4 because the current Prisma schema
does not yet have a `deletedAt` field or any soft-delete workflow.

Decision for this repo:

- carry this check forward to Day 5 when soft delete is introduced;
- do not fake the behavior earlier with undocumented filtering.

## Benchmark Command

Run the smoke benchmark against a running API server:

```bash
pnpm --filter mercato-api benchmark:catalog:read
```

Optional environment variables:

```bash
BENCHMARK_BASE_URL=http://127.0.0.1:3000
BENCHMARK_QUERY_PATH=/api/v1/products?limit=20
BENCHMARK_ITERATIONS=20
```
