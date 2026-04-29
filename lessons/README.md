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

## Task Files vs Full Lessons

Current files like `lessons/day_3/task_1.md` are implementation task notes, not full standalone lessons. Full lesson pages must follow the complete section order from `CURRICULUM.md`: Main Quest, Build Delta, Theory, Frontend to Backend Translation, Production Reality, Tricky Points, Practical Tasks, Boss Fight, Interview Q&A, Loot, Checkpoint, Cheat Sheet.
