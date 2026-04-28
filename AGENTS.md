# Mercato Pay — Multi-Agent Source of Truth

## Canonical Source Priority

При конфликте инструкций использовать такой порядок:

1. `CURRICULUM.md`
2. `AGENTS.md`
3. `PROJECT_STATE.md`
4. текущий код репозитория
5. `.ai/shared/*`
6. tool-specific files (`CODEX.md`, `KIMI.md`, Copilot/Cursor/Windsurf rules)

`CURRICULUM.md` задаёт программу, day numbering, Build Delta и общую проектную траекторию. Если какой-то вспомогательный файл отстаёт, приоритет у `CURRICULUM.md`.

## Project Overview
Mercato Pay — платёжная платформа, pnpm-монорепо.

| Пакет | Стек |
|---|---|
| `apps/mercato-api` | Активный пакет: Node.js ESM, Express v5, TypeScript 6, Zod v4, Pino |
| `apps/mercato-web` | Планируемый пакет: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4 |
| `packages/shared` | Планируемый пакет: общие types, Zod schemas, utilities |

---

## Stack Details

### Backend (apps/mercato-api)
- **Runtime**: Node.js (ESM, `"type": "module"`)
- **Framework**: Express v5
- **Language**: TypeScript 6
- **Validation**: Zod v4 (all I/O boundaries)
- **Logging**: Pino + pino-http (structured JSON)
- **Package manager**: pnpm 10

### Frontend (planned)
- **Framework**: Next.js 15 (App Router)
- **UI**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **State**: Zustand (client) + TanStack Query (server)
- **Forms**: React Hook Form + Zod resolvers
- **HTTP client**: ky

### Tooling
- **Linting/Formatting**: Biome (NOT ESLint/Prettier — never suggest them)
- **Testing**: Vitest + Testing Library after test harness is added
- **Build**: `tsc` for API today; web build will be added with `mercato-web`

---

## Commands
```bash
# Root
pnpm dev            # Start API dev server (tsx watch)
pnpm build          # Build all packages
pnpm type-check     # TypeScript check (all packages)
pnpm lint           # Biome lint
pnpm lint:fix       # Biome auto-fix
pnpm format         # Biome format

# API only
pnpm --filter mercato-api dev
pnpm --filter mercato-api type-check
pnpm --filter mercato-api build
pnpm --filter mercato-api start
```

---

## Supplementary Context

`AGENTS.md` остаётся главным источником правды. Дополнительный контекст и tool-specific инструкции лежат здесь:

- `CURRICULUM.md` — канонический roadmap, day structure и Build Delta contract
- `PROJECT_STATE.md` — честный снимок текущего состояния репозитория
- `.ai/shared/*` — общие архитектурные и review-правила для всех AI-инструментов
- `.ai/prompts/*` — готовые prompt templates для implementation, review и debugging
- `CODEX.md`, `KIMI.md` — короткие tool-specific summaries
- `.github/copilot-instructions.md`, `.cursor/rules/mercato-pay.mdc`, `.windsurf/rules/mercato-pay.md` — адаптеры под конкретные IDE/agents

Если любой из этих файлов конфликтует, приоритет у `CURRICULUM.md`, затем у `AGENTS.md`, затем у текущего кода.

---

## Code Conventions

### TypeScript
- No `any` — use `unknown` + Zod narrowing
- Strict mode always on
- All public APIs must have explicit return types
- Prefer `type` over `interface` for data shapes
- Prefer `interface` for contracts (service interfaces)

### API Design
- All responses: `{ data: T | null, error: string | null, meta?: object }`
- Errors: never throw raw strings, always `new Error(message)` or Zod errors
- Validation at route entry via Zod — fail fast
- HTTP status codes: 200/201/204 for success, 400/401/403/404/409/422/500

### File Structure
Current state:
```
apps/mercato-api/src/
├── app.ts
├── main.ts
└── config/
    └── env.ts
```

Target direction as the project grows:
```
apps/mercato-api/src/
├── health/
├── payments/
├── users/
├── config/
├── shared/
└── main.ts
```

### Commits
- Format: `type(scope): message` — `feat(payments): add Stripe webhook handler`
- Types: `feat`, `fix`, `refactor`, `test`, `chore`, `docs`, `perf`
- Branch: `feature/<slug>`, `fix/<slug>`, `chore/<slug>`
- PR title: < 70 chars, imperative mood ("Add Stripe subscriptions")

### Biome (не ESLint!)
- Используй `pnpm lint:fix` для автофикса
- Используй `pnpm format` для форматирования
- Никогда не игнорируй Biome ошибки без причины

---

## Multi-Agent Routing

### Claude (Opus 4.7) — Архитектор
**Использовать для:**
- Brainstorming, написание спеков
- Генерация планов (writing-plans skill)
- Архитектурные решения, trade-offs
- Code review с оценкой severity
- Финальная верификация перед мёрджем
- Задачи требующие глубокого рассуждения ("ultrathink")

**Никогда:** механическая работа, массовые рефакторинги

### Codex (OpenAI) — Быстрый Исполнитель
**Использовать для:**
- Выполнение готовых планов (до 6 параллельных задач)
- TypeScript fixes, lint cleanup
- CI/CD конфиги, Dockerfile
- Точечные баг-фиксы по явному описанию

**Никогда:** планирование, архитектурные решения

### Kimi K2.6 (OpenCode) — Массовый Исполнитель
**Использовать для:**
- Массовый рефакторинг (50+ файлов)
- Долгие автономные запуски (4-12 часов)
- Бюджетная работа

### Gemini, Antigravity, Qwen, DeepSeek — Специализированные Исполнители
**Использовать для:**
- Те же задачи что Codex/Kimi
- Следуют executor-no-planning skill
- Выполняют только из docs/plans/

### Hard Rules (обязательные для всех агентов)
1. Codex, Kimi, Gemini, Antigravity, Qwen, DeepSeek — **НИКОГДА не планируют**
2. Claude — **НИКОГДА** не делает механическую bulk-работу
3. Все агенты читают `AGENTS.md` как единственный источник правды
4. Все агенты используют skills из `.agents/skills/`
5. Планы хранятся в `docs/plans/`
6. Спеки хранятся в `docs/specs/`
7. Никогда не коммитить `.env`, `secrets/`, credentials

---

## Installed Skills
| Skill | Назначение |
|---|---|
| `brainstorming` | Сократические вопросы перед любой фичей |
| `writing-plans` | Создание детальных планов для исполнителей |
| `executing-plans` | Выполнение плана по TDD шаг за шагом |
| `planner-claude-only` | Claude планирует и останавливается — не исполняет |
| `executor-no-planning` | Исполнитель только исполняет, не планирует |
| `handoff-protocol` | Формат передачи плана между агентами |
| `shared-context-loader` | Загрузка общего контекста в начале сессии |
| `verification-gate` | Финальный gate перед merge |
| `finishing-a-development-branch` | Завершение ветки и открытие PR |
| `requesting-code-review` | Запрос и обработка code review |
| `using-git-worktrees` | Управление git worktrees для параллельной работы |
| `frontend-developer` | Next.js/React/TypeScript разработка |
| `backend-developer` | Node.js/Express/NestJS/Redis разработка |
| `test-driven-development` | Методология TDD |
| `code-reviewer` | Review с триажем severity |
| `qa-engineer` | QA-стратегия и тестирование |
| `project-manager` | PM: декомпозиция задачи на команду |
| `api-designer` | REST API дизайн |
| `database-designer` | Схема БД и миграции |
| `security-auditor` | Security review |
| `performance-optimizer` | Анализ производительности |
| `docker-and-ci` | Docker и CI/CD |

## Team (Sub-Agents)
| Агент | Роль |
|---|---|
| `project-manager` | PM — получает задачу, декомпозирует, делегирует команде |
| `frontend-developer` | Frontend: Next.js, React, TypeScript |
| `backend-developer` | Backend: Node.js, Express, Zod, Pino |
| `tech-lead` | Tech Lead: архитектура, сложные решения |
| `code-reviewer` | Reviewer: code quality, security, performance |
| `qa-engineer` | QA: тест-стратегия, e2e, интеграционные тесты |
| `devops-engineer` | DevOps: Docker, CI/CD, деплой |
| `database-expert` | DB: схема, миграции, оптимизация |
| `security-engineer` | Security: аудит, уязвимости, compliance |
