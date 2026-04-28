# Mercato Pay — Multi-Agent Setup Instructions

## Что настроено

Полное мультиагентное окружение для 7 AI-инструментов (Claude, Codex, Kimi, Gemini, Antigravity, Qwen, DeepSeek) с общими skills, sub-agents и планами через симлинки.

---

## Структура файлов

```
mercato_pay/
├── AGENTS.md                    ← единственный источник правды для всех агентов
├── CLAUDE.md  → AGENTS.md      ← симлинк
├── GEMINI.md  → AGENTS.md      ← симлинк
├── .env.example                 ← шаблон переменных окружения
├── Makefile                     ← быстрые команды
├── .agents/
│   ├── skills/ (22 skills)      ← общие skills для всех агентов
│   ├── agents/ (9 sub-agents)   ← команда субагентов
│   └── commands/ (5 команд)     ← slash-команды
├── .claude/
│   ├── skills/   → ../.agents/skills    (симлинк)
│   ├── agents/   → ../.agents/agents    (симлинк)
│   ├── commands/ → ../.agents/commands  (симлинк)
│   ├── settings.json
│   └── settings.local.json
├── .codex/
│   ├── skills/   → ../.agents/skills    (симлинк)
│   ├── prompts/  → ../.agents/commands  (симлинк)
│   ├── agents/   → ../.agents/agents    (симлинк)
│   └── config.toml
├── .opencode/                   ← для Kimi, Antigravity, Qwen, DeepSeek
│   ├── skills/   → ../.agents/skills    (симлинк)
│   ├── agents/   → ../.agents/agents    (симлинк)
│   ├── commands/ → ../.agents/commands  (симлинк)
│   └── config.json
└── docs/
    ├── specs/   ← спеки фич (что строим)
    └── plans/   ← планы для исполнителей (как строим)
```

---

## Skills (22 штуки)

Лежат в `.agents/skills/<name>/SKILL.md`. Читаются всеми агентами через симлинки.

### Workflow Skills

| Skill | Назначение |
|---|---|
| `brainstorming` | Сократические вопросы перед любой фичей |
| `writing-plans` | Создание детальных планов с TDD-задачами |
| `executing-plans` | Выполнение плана по RED-GREEN-REFACTOR |
| `planner-claude-only` | Claude планирует и СТОП — не исполняет |
| `executor-no-planning` | Codex/Kimi/etc — только исполняет, не планирует |
| `handoff-protocol` | Формат передачи планов между агентами |
| `shared-context-loader` | Загрузка контекста в начале каждой сессии |
| `verification-gate` | Gate перед merge: typecheck + lint + tests + build + review |
| `finishing-a-development-branch` | PR creation после прохождения gate |
| `requesting-code-review` | Структурированный code review с severity triagem |
| `using-git-worktrees` | Git worktrees для параллельной работы агентов |

### Development Skills

| Skill | Назначение |
|---|---|
| `frontend-developer` | Next.js 15 App Router + React 19 + Tailwind v4 паттерны |
| `backend-developer` | Express v5 + Zod v4 + Pino, payment-grade rules |
| `test-driven-development` | RED-GREEN-REFACTOR + Vitest паттерны |
| `code-reviewer` | Checklist: security → correctness → types → perf |
| `qa-engineer` | Payment-specific тест сценарии + E2E стратегия |
| `project-manager` | PM: декомпозиция фичи на треки + делегирование |
| `api-designer` | REST API conventions, Zod schemas, response envelope |
| `database-designer` | PostgreSQL + Drizzle ORM, integer amounts, event sourcing |
| `security-auditor` | OWASP Top 10 + PCI DSS basics, payment security |
| `performance-optimizer` | Profiling + N+1 detection + Core Web Vitals |
| `docker-and-ci` | Dockerfile multi-stage + docker-compose + GitHub Actions |

---

## Команда Sub-Agents (9 человек)

Лежат в `.agents/agents/<name>.md`. Каждый — специализированный субагент с чётко очерченной ролью.

| Agent | Имя | Роль | Модель |
|---|---|---|---|
| `project-manager` | Alex | Декомпозиция задачи → делегирование команде | Opus 4.7 |
| `tech-lead` | Sam | Архитектурные решения, разблокирование | Opus 4.7 |
| `frontend-developer` | Mia | Next.js + React + TypeScript | Sonnet 4.6 |
| `backend-developer` | Jordan | Node.js + Express + Zod + Pino | Sonnet 4.6 |
| `code-reviewer` | Riley | Code quality + security review | Opus 4.7 |
| `qa-engineer` | Morgan | Тест-стратегия + edge cases | Sonnet 4.6 |
| `devops-engineer` | Casey | Docker + CI/CD + инфраструктура | Sonnet 4.6 |
| `database-expert` | Taylor | PostgreSQL + Drizzle + миграции | Sonnet 4.6 |
| `security-engineer` | Quinn | Security audit + PCI DSS | Opus 4.7 |

---

## Slash-команды

| Команда | Кто | Что делает |
|---|---|---|
| `/plan` | Claude | brainstorming → spec → план → self-review → СТОП |
| `/sprint` | Claude | PM декомпозирует на треки → все планы → инструкции для команды |
| `/execute` | Codex/Kimi/etc | TDD выполнение плана по задачам |
| `/verify` | Claude | Полный gate перед merge |
| `/review` | Claude | Code review с severity triagem |

---

## Рабочий процесс

### Фаза 1: Планирование (Claude, ~10-20 мин)

```
claude
> /sprint Добавить Stripe subscriptions с trial periods
```

Claude через `project-manager` skill:
- Задаёт уточняющие вопросы (если нужно)
- Создаёт `docs/specs/` (что строим)
- Создаёт `docs/plans/` для каждого трека (как строим)
- Выдаёт точные команды для каждого исполнителя

**Останови Claude. Проверь планы в редакторе. План = контракт.**

### Фаза 2: Исполнение (Codex/Kimi/etc, параллельно)

Открой новые терминалы для каждого трека:

```
# Backend track → Codex
codex
> Read docs/plans/2026-04-28-stripe-api-plan.md. Use executor-no-planning skill.

# Frontend track → Kimi (параллельно)
kimi (через OpenCode)
> Read docs/plans/2026-04-28-stripe-ui-plan.md. Use executor-no-planning skill.
```

Каждый исполнитель:
- Пишет тест ПЕРВЫМ (RED)
- Реализует минимальный код (GREEN)
- Рефакторит (REFACTOR)
- Делает коммит: `task N: <title>`

### Фаза 3: Верификация (Claude, ~5-10 мин)

```
claude
> /verify
```

Claude прогоняет:
1. `git status` — чистое дерево
2. `pnpm type-check` — ноль TS ошибок
3. `pnpm lint` — ноль Biome ошибок
4. `pnpm test` — все зелёные
5. `pnpm build` — успешный
6. Соответствие плану и спеку
7. Code review через `code-reviewer` субагент

Отчёт: `docs/plans/<slug>-verification.md`

### Фаза 4: PR

```
claude
> Activate finishing-a-development-branch skill
```

---

## Параллельная работа (несколько задач)

```bash
# Создать worktree для каждого трека
git worktree add -b feature/stripe-api ../mercato_pay-stripe-api main
git worktree add -b feature/stripe-ui  ../mercato_pay-stripe-ui  main

# Codex работает в первом worktree
# Kimi работает во втором worktree
# Никаких конфликтов
```

---

## Makefile — быстрые команды

```bash
make help           # Показать все команды
make dev            # Запустить API в dev режиме
make quality        # type-check + lint + test + build
make team-status    # Статус спринта (планы, блокеры, вопросы)
make skills-list    # Список всех skills
make team-list      # Список агентов
make docker-up      # Запустить postgres + redis локально
make setup          # Первичная установка (.env + pnpm install)
```

---

## Ключевые правила (для всех агентов)

### Архитектура
- `AGENTS.md` = единственный источник правды — все читают его первым
- Планы живут в `docs/plans/` — `.md` файлы, общие для всех агентов
- Claude планирует, остальные исполняют — строгое разделение ролей

### Код
- **TDD обязателен** — тест пишется до кода, всегда
- **Biome, не ESLint/Prettier** — `pnpm lint:fix` и `pnpm format`
- **Amount = integer (cents)** — никогда float для денег
- **Response envelope** — все API ответы `{ data, error, meta? }`
- **No `any`** — только `unknown` + Zod narrowing
- **No `console.log`** — только Pino logger
- **ESM imports** — расширение `.js` обязательно в imports

### Безопасность
- Никогда `.env` в git — только `.env.example`
- Никогда card numbers в логах
- Идемпотентность на всех payment POST endpoints
- Транзакции для всех финансовых mutations

---

## Добавление нового агента (Antigravity, Qwen, etc)

Если инструмент умеет читать `.md` файлы из папки — просто добавь симлинки:

```bash
mkdir -p .<tool-name>
ln -sf ../.agents/skills   .<tool-name>/skills
ln -sf ../.agents/agents   .<tool-name>/agents
ln -sf ../.agents/commands .<tool-name>/prompts
```

Убедись что агент читает `AGENTS.md` в начале сессии.

---

## Редактирование skills и agents

Все файлы находятся в `.agents/` — симлинки указывают туда из `.claude/`, `.codex/`, `.opencode/`.

**Обновить skill для всех агентов сразу:**
```bash
# Редактируй один файл — все агенты получат изменения
nano .agents/skills/backend-developer/SKILL.md
```

**Добавить новый skill:**
```bash
mkdir .agents/skills/my-new-skill
nano .agents/skills/my-new-skill/SKILL.md
# Симлинки уже указывают на папку .agents/skills/ — skill доступен всем
```

**Добавить нового субагента:**
```bash
nano .agents/agents/my-agent.md
# Аналогично — доступен всем инструментам через симлинки
```
