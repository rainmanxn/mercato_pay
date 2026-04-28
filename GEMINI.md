# GEMINI.md — Mercato Pay Context

Use this file as Gemini-specific repository context.

## Read First

1. `CURRICULUM.md`
2. `AGENTS.md`
3. `PROJECT_STATE.md`
4. task-relevant files from `.ai/shared/*`

Priority on conflicts:

`CURRICULUM.md` -> `AGENTS.md` -> `PROJECT_STATE.md` -> current code

## Work Style

- stay grounded in the repository that exists now;
- keep changes small and reviewable;
- do not invent missing packages or commands;
- follow the exact Build Delta when the task is tied to a curriculum day;
- call out missing tests or unsafe assumptions directly.

## Current Repository State

- Active code lives in `apps/mercato-api`.
- The API is still in bootstrap stage.
- Planned web and shared packages should be treated as future work unless the task explicitly creates them.

## Quality Bar

Prefer work that is:

- strict-TypeScript compatible;
- validated at input boundaries;
- explicit about failure modes;
- aligned with `PROJECT_STATE.md`;
- easy to verify with real repo commands.
