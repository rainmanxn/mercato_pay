# Code Standards — Mercato Pay

## TypeScript

- Use strict mode.
- Avoid `any`; prefer `unknown` plus parsing.
- Keep exported APIs explicit.
- Use Zod for external input boundaries.

## API rules

- Validate request body, query, and params at the boundary.
- Prefer a consistent response envelope: `{ data, error, meta? }` once response helpers are introduced.
- Do not pass raw request objects into domain logic.
- Keep route handlers thin.

## Runtime and logging

- Do not keep production `console.log` once structured logging is available.
- Centralize boot/config concerns.
- Log request or domain identifiers when they exist.
- Never log secrets, tokens, or payment-sensitive data.

## Data and money

- Use integer minor units for money.
- Plan multi-step financial mutations around transactions.
- Keep external provider calls outside DB transactions.

## Change discipline

- Prefer the smallest correct change.
- Do not scaffold large subsystems without a concrete consumer.
- Keep docs aligned with actual repository state.
