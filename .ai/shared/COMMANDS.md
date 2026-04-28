# Commands — Mercato Pay

Use actual package scripts from the repository. Do not invent missing commands.

## Root

```bash
pnpm dev
pnpm build
pnpm type-check
pnpm lint
pnpm lint:fix
pnpm format
```

## API

```bash
pnpm --filter mercato-api dev
pnpm --filter mercato-api build
pnpm --filter mercato-api type-check
pnpm --filter mercato-api start
```

## Useful checks

```bash
git status --short
git diff --stat
curl -i http://localhost:3000/health
```

## Command rule

If a suggested command does not exist in `package.json`, either add it deliberately or document the exact raw command instead.
