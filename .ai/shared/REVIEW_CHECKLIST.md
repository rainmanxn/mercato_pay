# Review Checklist — Mercato Pay

Use this before marking work complete.

## Correctness

- Does the change do what the task asked for?
- Does it stay aligned with the current repo state?
- Are invalid inputs handled deliberately?

## Design

- Is the change small and reviewable?
- Are responsibilities in the right files?
- Is there needless scaffolding or speculation?

## Security and safety

- Are secrets excluded from logs and responses?
- Are external inputs validated?
- If the change touches money/auth/webhooks, are failure modes considered?

## Observability

- Are logs or errors actionable?
- Is configuration validated early?
- Is behavior debuggable without guesswork?

## Tests

- Were relevant tests added?
- If tests were not added, is the gap called out explicitly?

## Documentation

- Does `PROJECT_STATE.md` still describe the repo honestly?
- Do agent-facing docs match current reality?
