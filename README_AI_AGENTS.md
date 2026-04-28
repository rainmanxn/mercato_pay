# AI Agent Context Pack for Mercato Pay

This repository already uses `AGENTS.md` as the primary instruction file for all coding agents.

`CURRICULUM.md` must also be treated as canonical for the 60-day program structure, day sequencing, and exact Build Delta requirements.

These files extend that setup:

- `PROJECT_STATE.md` keeps a small, honest snapshot of what is actually built.
- `.ai/shared/*` stores reusable project context, standards, and review checklists.
- `.ai/prompts/*` stores reusable prompt templates for implementation, review, architecture checks, and debugging.
- `CODEX.md` and `KIMI.md` give short tool-specific summaries without duplicating the full source of truth.
- `.github/copilot-instructions.md`, `.cursor/rules/mercato-pay.mdc`, and `.windsurf/rules/mercato-pay.md` adapt the same rules for specific tools.

Usage rule:

1. Read `CURRICULUM.md` for program and lesson truth.
2. Read `AGENTS.md` for repository agent rules.
3. Read `PROJECT_STATE.md` for the current repo snapshot.
4. Pull only the `.ai/shared/*` files relevant to the task.
5. Use `.ai/prompts/*` as templates, not as mandatory workflow.

Integration note:

- The archive version of `AGENTS.md` was not copied over this repository's existing file because the current project already has a stronger, more specific source of truth.
- The repository-local `CURRICULUM.md` exists and should be linked from agent context files wherever task planning or day-based execution is discussed.
- Existing `CLAUDE.md` and `GEMINI.md` symlinks were kept as-is because they already point to `AGENTS.md`.
