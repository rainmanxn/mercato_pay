# Task Protocol — Mercato Pay

Use this for a scoped implementation or review task.

## Step 1 — Read context

Start with:

- `CURRICULUM.md` when the task is tied to a day, lesson, or sprint milestone
- `AGENTS.md`
- `PROJECT_STATE.md`
- the files that already exist in the relevant area
- only the `.ai/shared/*` files needed for the task

## Step 2 — Define the change

State explicitly:

- which curriculum day or milestone applies, if any;
- what is being added or fixed;
- what failure mode or confusion it addresses;
- which files will change;
- how the result will be verified.

## Step 3 — Implement

- inspect existing code before editing;
- prefer small changes;
- avoid unrelated refactors;
- keep docs accurate.

## Step 4 — Verify

Use real repository commands. Typical checks:

```bash
pnpm type-check
pnpm lint
pnpm build
curl -i http://localhost:3000/health
```

## Step 5 — Update state

If the repository meaningfully changes, update `PROJECT_STATE.md`.
