# Architecture Map — Mercato Pay

## Current repository shape

```txt
mercato_pay/
├── AGENTS.md
├── PROJECT_STATE.md
├── apps/
│   └── mercato-api/
│       ├── src/
│       │   ├── app.ts
│       │   ├── main.ts
│       │   └── config/
│       │       └── env.ts
│       └── package.json
├── docs/
└── .agents/
```

## Current API responsibilities

- `src/app.ts` creates the Express app and registers middleware/routes.
- `src/main.ts` boots the process.
- `src/config/env.ts` validates environment variables.

## Intended growth path

As the API expands, prefer feature-oriented boundaries:

```txt
apps/mercato-api/src/
├── health/
├── users/
├── products/
├── checkout/
├── payments/
├── webhooks/
├── shared/
└── config/
```

## Guardrails

- introduce structure when the code needs it, not before;
- keep business logic out of route handlers;
- keep config parsing centralized;
- make future payment-critical flows idempotent and observable from the start.
