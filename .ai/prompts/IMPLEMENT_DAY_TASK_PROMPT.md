# Prompt — Implement Scoped Task

Use this prompt with a coding agent.

```txt
Read these files first:
- CURRICULUM.md
- AGENTS.md
- PROJECT_STATE.md
- the files already present in the affected area
- any relevant files from .ai/shared/*

Task:
Implement the requested scoped change in Mercato Pay.

Rules:
1. If the task maps to a curriculum day, use the exact Build Delta from CURRICULUM.md.
2. Stay grounded in files that actually exist.
3. Do not invent missing apps, packages, or infrastructure unless the task requires creating them.
4. Inspect existing code before editing.
5. Make the smallest production-correct change.
6. Use TypeScript strict mode.
7. Avoid any.
8. Prefer structured logging over console.log in production paths.
9. If tests are missing, call that out clearly.
10. Update PROJECT_STATE.md if the repository state changes.
11. End with:
   - files changed;
   - verification command;
   - failure mode or risk covered;
   - remaining gaps.

Before editing, show a concise implementation plan.
```
