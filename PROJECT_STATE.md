# PROJECT_STATE.md — Mercato Pay

Update this file when the repository state materially changes.

## Current status

- Project: Mercato Pay
- Phase: API bootstrap
- Branch: `main`
- Git history: repository initialized, no commits yet
- Canonical roadmap: `CURRICULUM.md`
- Active app: `apps/mercato-api`
- Planned apps: `apps/mercato-web`, `packages/shared`

## Built files

```txt
apps/mercato-api/src/app.ts
apps/mercato-api/src/main.ts
apps/mercato-api/src/config/env.ts
```

## Working features

- Express app factory in `app.ts`
- JSON body parsing via `express.json()`
- `GET /health` endpoint returning status and uptime
- Environment schema for `NODE_ENV` and `PORT`

## Known gaps

- `main.ts` still hardcodes port `3000` instead of using `config/env.ts`
- Startup logging is still `console.log`, not Pino
- No test harness yet
- No standardized API response envelope yet
- No web app or shared package yet

## Current commands

```bash
pnpm dev
pnpm build
pnpm type-check
pnpm lint
pnpm lint:fix
pnpm format
pnpm --filter mercato-api dev
pnpm --filter mercato-api build
pnpm --filter mercato-api type-check
pnpm --filter mercato-api start
```

## Next sensible milestones

- Wire `env.ts` into bootstrapping
- Replace startup `console.log` with structured logging
- Add readiness/error handling foundations
- Add test setup before feature growth
