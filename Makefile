# Mercato Pay — Developer Makefile
# Usage: make <target>

.PHONY: help dev build test lint format type-check \
        plan sprint execute verify review pr \
        docker-up docker-down docker-logs \
        team-status

# ─── Help ────────────────────────────────────────────────────────────────────

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ─── Development ─────────────────────────────────────────────────────────────

dev: ## Start API in dev mode
	pnpm dev

dev-web: ## Start web in dev mode
	pnpm --filter mercato-web dev

dev-all: ## Start all services (requires docker)
	docker-compose up -d postgres redis && pnpm dev

# ─── Quality ─────────────────────────────────────────────────────────────────

build: ## Build all packages
	pnpm build

test: ## Run all tests
	pnpm test --run

test-watch: ## Run tests in watch mode
	pnpm test

test-coverage: ## Run tests with coverage
	pnpm test --run --coverage

lint: ## Run Biome lint check
	pnpm lint

lint-fix: ## Run Biome lint with auto-fix
	pnpm lint:fix && pnpm format

type-check: ## Run TypeScript type check
	pnpm type-check

format: ## Format all files with Biome
	pnpm format

quality: type-check lint test build ## Run full quality gate
	@echo "✅ All quality checks passed"

# ─── Agent Workflow ──────────────────────────────────────────────────────────

plan: ## [Claude] Start feature planning (brainstorm → spec → plan)
	@echo "Open Claude Code and type:"
	@echo "  /plan <feature description>"
	@echo ""
	@echo "Or manually: Activate planner-claude-only skill"

sprint: ## [Claude] Full sprint planning with team decomposition
	@echo "Open Claude Code and type:"
	@echo "  /sprint <feature description>"
	@echo ""
	@echo "Or: Activate project-manager skill with your feature request"

execute: ## [Codex/Kimi] Execute a plan file
	@if [ -z "$(PLAN)" ]; then \
		echo "Available plans:"; \
		ls docs/plans/*.md 2>/dev/null | grep -v "\-review\|\-blockers\|\-questions\|\-completion\|\-verification\|\-sprint\|\-qa" | head -10; \
		echo ""; \
		echo "Usage: make execute PLAN=docs/plans/<file>.md"; \
	else \
		echo "In Codex/Kimi, run:"; \
		echo "  Read $(PLAN) and execute it using executor-no-planning skill."; \
	fi

verify: ## [Claude] Run verification gate on completed plan
	@echo "Open Claude Code and type:"
	@echo "  /verify"
	@echo ""
	@echo "Or: Activate verification-gate skill"

review: ## [Claude] Run code review on current changes
	@echo "Open Claude Code and type:"
	@echo "  /review"
	@echo ""
	@echo "Or: Activate requesting-code-review skill"

pr: ## [Claude] Create PR after verification passes
	@echo "Open Claude Code and type:"
	@echo "  Activate finishing-a-development-branch skill"

# ─── Docker ──────────────────────────────────────────────────────────────────

docker-up: ## Start local dev services (postgres, redis)
	docker-compose up -d postgres redis
	@echo "Services started:"
	@echo "  PostgreSQL: localhost:5432"
	@echo "  Redis: localhost:6379"

docker-down: ## Stop all docker services
	docker-compose down

docker-logs: ## View API logs
	docker-compose logs -f api

docker-build: ## Build Docker images
	docker build -f apps/mercato-api/Dockerfile -t mercato-api:dev .
	docker build -f apps/mercato-web/Dockerfile -t mercato-web:dev .

# ─── Team Status ─────────────────────────────────────────────────────────────

team-status: ## Show current sprint status
	@echo "═══════════════════════════════════"
	@echo "  Mercato Pay — Team Status"
	@echo "═══════════════════════════════════"
	@echo ""
	@echo "📋 Active Plans:"
	@ls docs/plans/*.md 2>/dev/null | grep -v "\-review\|\-blockers\|\-questions\|\-completion\|\-verification\|\-sprint\|\-qa" || echo "  None"
	@echo ""
	@echo "✅ Completed:"
	@ls docs/plans/*-completion-report.md 2>/dev/null || echo "  None"
	@echo ""
	@echo "🚫 Blockers:"
	@ls docs/plans/*-blockers.md 2>/dev/null || echo "  None"
	@echo ""
	@echo "❓ Questions:"
	@ls docs/plans/*-questions.md 2>/dev/null || echo "  None"
	@echo ""
	@echo "🔍 Verifications:"
	@ls docs/plans/*-verification.md 2>/dev/null || echo "  None"
	@echo ""
	@echo "📝 Recent git activity:"
	@git log --oneline -5 2>/dev/null || echo "  No git history"

# ─── Setup ───────────────────────────────────────────────────────────────────

setup: ## Initial setup: install deps, copy .env
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "Created .env from .env.example — fill in your values"; \
	fi
	pnpm install
	@echo "✅ Setup complete. Next: docker-compose up -d postgres redis"

skills-list: ## List all installed skills
	@echo "═══════════════════════════════════"
	@echo "  Installed Skills"
	@echo "═══════════════════════════════════"
	@ls .agents/skills/ | while read skill; do \
		desc=$$(grep "^description:" .agents/skills/$$skill/SKILL.md 2>/dev/null | sed 's/description: //'); \
		echo "  $$skill"; \
	done

team-list: ## List all team agents
	@echo "═══════════════════════════════════"
	@echo "  Team Agents"
	@echo "═══════════════════════════════════"
	@ls .agents/agents/ | sed 's/.md//' | while read agent; do \
		echo "  $$agent"; \
	done
