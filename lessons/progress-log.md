# Progress Log

Этот файл хранит общий журнал учебного прогресса по заданиям. Идея простая: после каждого запроса сохранять не только результат, но и контекст принятого решения, чтобы в следующих заданиях можно было быстро восстановить что уже сделано, как и почему.

## 2026-05-05 · Day 5 · Lessons

Статус: задания Day 5 переписаны и приведены к рабочему состоянию для текущего репозитория; рядом с каждым markdown создана HTML-версия урока.

Что сделано:

- создана папка `lessons/day_5/`;
- создано 7 task-файлов для Day 5:
  - `task_1.md` — class-based services, ручной DI и `AuthService` stub;
  - `task_2.md` — write-side DTO contract и whitelist для seller endpoints;
  - `task_3.md` — `deletedAt`, migration, DB constraints и влияние на read-side;
  - `task_4.md` — ownership helper и create flow;
  - `task_5.md` — partial PATCH semantics и idempotent update;
  - `task_6.md` — stock endpoint, soft delete и audit log foundation;
  - `task_7.md` — tests, ownership secrecy и `docs/architecture/write-side-rules.md`.
- исправлены противоречия между объяснениями и примерами кода;
- убраны нерабочие примеры, которые ссылались на несуществующее поле `role` и некорректный тестовый setup;
- все задания привязаны к текущей Prisma-схеме, текущему `validate(...)` middleware и существующим test helpers;
- для каждого `task_*.md` создан соседний `task_*.html` с общей стилизацией `lesson.css`.

На что опирались:

- `CURRICULUM.md`, Day 5 Build Delta и оба Production Upgrade блока;
- текущее состояние `apps/mercato-api` после Day 4 read-side hardening;
- `PROJECT_STATE.md`, где Day 4 уже считается активной фазой и тестовый harness присутствует;
- `lessons/README.md`, включая правила про Build Delta discipline, production rubric и local architecture enhancement notes.

Почему Day 5 разложен именно так:

- сначала фиксируется архитектурная основа через class-based services и manual DI, иначе write-side быстро станет tightly coupled;
- затем отдельно задается write contract, чтобы не протащить `req.body` прямо в Prisma;
- soft delete и DB constraints вынесены до мутаций, потому что они задают правила хранения данных;
- ownership, partial PATCH и stock/delete идут отдельными шагами, потому что это разные security и business semantics;
- завершает день связка tests + architecture notes, чтобы write-side был не только реализован, но и защищаем на интервью и в review.

## 2026-05-04 · Production Audit — Day 4 Hardening

Статус: изменения внесены в код и полностью задокументированы.

### Что сделано

Проведён сквозной production audit API-слоя. Выявлено и исправлено 12 проблем в реальном коде:

**Утечка данных (критично)**
- `getProductById` возвращал полную Prisma-модель `Product` с внутренними FK-полями `sellerId`, `categoryId`. Исправлено: теперь использует `productPublicSelect` + `mapProductToPublicRecord`.
- `handleGetProductById` читал `req.params.id` напрямую в обход `validate`-middleware. Исправлено: читает из `res.locals.validated.params`.

**Безопасность**
- `x-request-id` принимал любые строки от клиента. Исправлено: принимается только UUID-формат.
- `express.json()` не имел лимита тела. Исправлено: `{ limit: '256kb' }`.

**Консистентность API**
- `handleGetProductById` и `handleListCategories` не включали `apiVersion` и `requestId` в ответ. Исправлено.
- Не было catch-all для неизвестных роутов — Express отдавал HTML. Исправлено: создан `not-found.middleware.ts`.

**Наблюдаемость**
- `AppError` не логировались. Исправлено: `warn` для 4xx, `error` для 5xx.
- Unhandled errors логировались без stack trace. Исправлено: ключ `err:` для Pino-сериализации.

**Корректность**
- DB health check был заглушкой `delay(20)`. Исправлено: реальный `prisma.$queryRaw\`SELECT 1\``.
- `productByIdParamsSchema` принимал любую строку для `id`. Исправлено: `z.string().uuid()`.
- Устаревшие комментарии `// Day 1 stub` в `main.ts`. Удалены.

**База данных**
- Отсутствовали составные индексы для cursor pagination. Добавлено: `(createdAt, id)`, `(priceCents, createdAt, id)`, `(name, createdAt, id)`.
- Добавлены скрипты `db:seed`, `db:migrate`, `db:migrate:deploy`, `db:generate`, `lint:fix` в `package.json`.

### Документация обновлена

- `docs/architecture/api-contract.md` — добавлены: envelope-правила, UUID-правило для request-id, JSON body limit, правило validated params, public select rule, 404-правило, error logging levels.
- `docs/architecture/domain-model-v1.md` — добавлен раздел Index Strategy с таблицей всех индексов и правилом для новых sort keys.
- `docs/architecture/production-hardening.md` — создан новый ADR, фиксирующий все 10 решений аудита с мотивацией и правилами для будущих фич.
- `PROJECT_STATE.md` — обновлён список файлов, working features, known gaps и команды.
- `lessons/README.md` — добавлен раздел Production Hardening Invariants с 8 правилами, которые обязательны для всех будущих задач.

### На что опирались

- Принципы: no internal data in public API, validate at the boundary, consistent response contract, immutable request ID.
- Практики: production audit approach крупных API-команд (Stripe, GitHub, Shopify API patterns).

### Ключевые решения

- Не добавлять `helmet` и rate-limiting сейчас — они требуют новых зависимостей и относятся к более позднему этапу (Day 5+ security layer).
- Не менять Redis health check — Redis не интегрирован, заглушка честно задокументирована.
- `256kb` JSON limit — достаточно для каталога, защищает от DoS, не ломает легитимные запросы.
- Composite index `(sortColumn, createdAt, id)` — минимально необходимое покрытие для compound cursor WHERE-clause в PostgreSQL.

## 2026-04-28 · Day 2 · Task 1

Статус: подготовлена инструкция, само задание в коде не выполнялось.

Что сделано:

- создан файл `lessons/day_2/task_1.md`;
- описан пошаговый порядок выполнения Day 2 Task 1;
- зафиксированы текущие исходные условия репозитория, чтобы не писать инструкцию в отрыве от реального кода.

На что опирались:

- `CURRICULUM.md`, раздел `Day 2 — HTTP Contract, Request IDs, Central Error Shape`;
- `AGENTS.md`, правило приоритета `CURRICULUM.md > AGENTS.md > PROJECT_STATE.md`;
- `PROJECT_STATE.md`;
- текущие файлы API:
  - `apps/mercato-api/src/app.ts`
  - `apps/mercato-api/src/main.ts`
  - `apps/mercato-api/src/config/env.ts`
  - `apps/mercato-api/src/middleware/request-id.middleware.ts`
  - `apps/mercato-api/src/types/express.d.ts`

Наблюдения по репозиторию на момент записи:

- ветка: `main`;
- `pnpm type-check` проходит;
- полный `pnpm lint` падает на уже существующих форматных замечаниях в репозитории;
- в рабочем дереве уже есть незакоммиченные заготовки для Day 2:
  - `apps/mercato-api/src/middleware/request-id.middleware.ts`
  - `apps/mercato-api/src/types/express.d.ts`

Почему инструкция построена именно так:

- порядок шагов повторяет Build Delta из `CURRICULUM.md`;
- в начало вынесен `requestId`, потому что он нужен и logger, и error middleware;
- отдельно отмечен конфликт правил: для error shape в этом задании приоритет у `CURRICULUM.md`;
- добавлен блок про текущие незакоммиченные файлы, чтобы не дублировать уже начатую работу.

Как использовать этот журнал дальше:

- для каждого следующего задания добавляй новую секцию по той же схеме:
  - дата и номер задания;
  - что реально сделано;
  - на какие файлы и документы опирались;
  - какие решения были приняты и почему;
  - какие ограничения или незавершенности остались.

### Update

Инструкция в `lessons/day_2/task_1.md` была переработана:

- текст ужат до рабочего конспекта;
- по каждому шагу добавлен пример целевого кода;
- у каждого куска кода кратко зафиксировано, почему он должен выглядеть именно так.

## 2026-04-29 · Day 2 · Task 2

Статус: подготовлена инструкция, само задание в коде не выполнялось.

Что сделано:

- создан файл `lessons/day_2/task_2.md`;
- описан следующий шаг Day 2: централизовать `/api/v1` через code-level prefix constant;
- зафиксировано, что `/api/v1` не должен жить в `.env`;
- добавлена проверочная схема для `products`, `categories`, `/health` и `/ready`.

На что опирались:

- локальное архитектурное решение текущего repo: держать `/api/v1` через code-level prefix constant;
- `CURRICULUM.md` v3, где Day 2 канонически требует публичные stub endpoints под `/api/v1`, но больше не требует отдельный API Versioning Rule на Day 2;
- текущие route-файлы:
  - `apps/mercato-api/src/routes/products.ts`
  - `apps/mercato-api/src/routes/categories.ts`
- текущий composition root:
  - `apps/mercato-api/src/app.ts`

Почему инструкция построена именно так:

- `task_1.md` уже описывает создание stub routes, но в примерах `/api/v1` зашит прямо в handlers;
- `task_2.md` теперь считается local architecture enhancement: публичный URL остается `GET /api/v1/products`, но version prefix задается централизованно;
- `/health` и `/ready` оставлены вне `/api/v1`, потому что это operational endpoints, а не business API.

## 2026-04-29 · Day 2 · Task 2.1

Статус: подготовлена инструкция, само задание в коде не выполнялось.

Что сделано:

- создан файл `lessons/day_2/task_2_1.md`;
- описано локальное архитектурное правило текущего repo: business code под `src/modules/<feature>/`;
- зафиксирована новая целевая структура: business code под `src/modules/<feature>/`;
- описан перенос текущих `products`, `categories` и `health` routes в новую архитектуру.

На что опирались:

- текущая структура `apps/mercato-api/src/routes/*`;
- локальное решение текущего repo про `API_V1_PREFIX`;
- будущая траектория Day 5, где появляется `apps/mercato-api/src/modules/products/products.service.ts`;
- production-паттерн feature-based grouping: код одной сущности лежит рядом.

Почему инструкция построена именно так:

- top-level `routes/`, `controllers/`, `services/` быстро размазывают одну сущность по разным папкам;
- `src/modules/products/` и `src/modules/categories/` лучше готовят проект к росту и будущему NestJS module mindset;
- cross-cutting middleware, config, runtime state и operational health endpoints оставлены вне `modules/`, потому что они не принадлежат одной business-сущности.

## 2026-04-29 · Curriculum v3 Alignment

Статус: учебные материалы синхронизированы с обновленным `CURRICULUM.md` v3.

Что сделано:

- добавлен `lessons/README.md` с правилами генерации уроков;
- в `CURRICULUM.md` добавлено repo adaptation rule для текущего `mercato_pay`;
- зафиксировано, что в этом repo используются Biome и Prisma 7, а Express v5 остается активным до явной миграции на NestJS в Day 15;
- Day 2 Task 2 и Task 2.1 помечены как local architecture enhancements, а не canonical Build Delta;
- Day 3 Task 1.1 помечен как local quality addendum к настройке PostgreSQL.

Почему это важно:

- `CURRICULUM.md` v3 снова стал главным источником правды для day numbering, Build Delta и production invariants;
- локальные улучшения больше не выглядят как обязательные требования curriculum;
- будущие Day 4+ уроки должны включать production rubric: correctness, security, reliability, observability, operations, performance и interview evidence.

## 2026-04-29 · Day 2 · Task 3

Статус: подготовлена инструкция, само задание в коде не выполнялось.

Что сделано:

- создан файл `lessons/day_2/task_3.md`;
- описан временный debug endpoint `GET /api/v1/debug/errors/:type`;
- задача закрывает Boss Fight Day 2: проверить все controlled `AppError` types и fallback для обычного `Error`;
- зафиксировано, что debug route не является business module и должен жить вне `src/modules/`.

На что опирались:

- `CURRICULUM.md`, Day 2 Boss Fight;
- текущая feature-based структура после Task 2.1;
- существующие классы ошибок в `apps/mercato-api/src/common/errors.ts`;
- текущие `requestIdMiddleware`, `requestLogger` и `errorMiddleware`.

Почему инструкция построена именно так:

- Day 2 должен доказать, что HTTP contract работает целиком: request id, logs, known errors, unknown errors и JSON shape;
- debug route временный, поэтому он вынесен в `src/debug/`, а не в `src/modules/`;
- проверка строится через реальные HTTP-запросы, потому что задача проверяет поведение middleware chain, а не отдельную функцию.

## 2026-04-29 · Day 3 · Lessons

Статус: подготовлены инструкции, сами задания в коде не выполнялись.

Что сделано:

- создана папка `lessons/day_3/`;
- создано 6 task-файлов для Day 3:
  - `task_1.md` — PostgreSQL 16 через Docker Compose, Prisma init, `DATABASE_URL`;
  - `task_2.md` — первая Prisma schema: `User`, `Seller`, `Category`, `Product`;
  - `task_3.md` — первая migration и repeatable seed;
  - `task_4.md` — замена in-memory handlers на Prisma queries;
  - `task_5.md` — `docs/architecture/domain-model-v1.md`;
  - `task_6.md` — Boss Fight: добавить `Product.currency` и описать production migration strategy.

На что опирались:

- `CURRICULUM.md`, раздел `Day 3 — PostgreSQL Awakening: Local DB, Prisma Init, First Schema`;
- текущий `PROJECT_STATE.md`, где Day 2 уже оставил feature-based module structure;
- текущая структура `apps/mercato-api/src/modules/<feature>/`;
- правило проекта: деньги хранятся как `Int` + `_cents`, не `Float`.

Почему инструкция построена именно так:

- Day 3 разбит на отдельные слои: infrastructure, schema, migration/seed, runtime queries, architecture note, schema-change Boss Fight;
- задачи продолжают новую feature-based architecture, а не возвращаются к top-level `routes/`;
- Boss Fight вынесен в отдельную задачу, потому что изменение required column на populated table требует отдельного production migration мышления.

## 2026-04-29 · Day 3 · Task 1.1

Статус: подготовлена инструкция, само задание в коде не выполнялось.

Что сделано:

- создан файл `lessons/day_3/task_1_1.md`;
- добавлен отдельный шаг про env-based DB credentials для `docker compose`;
- зафиксировано разделение: root `.env` для Postgres container, `apps/mercato-api/.env` для Prisma/API.

На что опирались:

- текущий `task_1.md`, где логин/пароль были захардкожены в примере `docker-compose.yml`;
- практический вопрос о том, где хранить логин и пароль БД;
- текущее требование приложения использовать `DATABASE_URL`.

Почему инструкция построена именно так:

- для Day 3 достаточно простого env-based подхода без усложнения secret management;
- `docker compose` и приложение читают разные env-файлы и это важно объяснить отдельно;
- задача убирает дублирование credentials внутри `docker-compose.yml`, но не ломает простоту Prisma setup.

## 2026-04-30 · Day 4 · Lessons

Статус: подготовлены инструкции, сами задания в коде не выполнялись.

Что сделано:

- создана папка `lessons/day_4/`;
- создано 7 task-файлов для Day 4:
  - `task_1.md` — validation boundary и Zod middleware для catalog queries;
  - `task_2.md` — typed response contract и compound cursor design;
  - `task_3.md` — `GET /api/v1/products` с filters, sorting, cursor pagination и explicit select;
  - `task_4.md` — `GET /api/v1/products/:id` и `GET /api/v1/categories` в том же read-side стандарте;
  - `task_5.md` — `Cache-Control`, `ETag`, `If-None-Match` для catalog endpoints;
  - `task_6.md` — integration tests, query-count guard и smoke benchmark под Day 4 SLO;
  - `task_7.md` — `docs/interview-notes/pagination.md` и Boss Fight offset vs cursor.

На что опирались:

- `CURRICULUM.md`, раздел `Day 4 — Catalog Read API: Filters, Sorting, Cursor Pagination`;
- `CURRICULUM.md`, блоки `Production Upgrade` и `Production Upgrade V2`;
- `lessons/README.md`, правило `Day 4+ Production Standard`;
- текущий `PROJECT_STATE.md`, где repo все еще находится в фазе Day 2 HTTP contract и уже использует feature-based modules;
- текущие runtime-файлы:
  - `apps/mercato-api/src/modules/products/*`
  - `apps/mercato-api/src/modules/categories/*`
  - `apps/mercato-api/src/middleware/error.middleware.ts`
  - `apps/mercato-api/prisma/schema.prisma`

Какие конфликты пришлось явно разрешить:

- `CURRICULUM.md` с Day 4 требует production-grade cursor pagination и richer response envelope, хотя текущий repo исторически шел через более простой Day 2 `{ data, error }` contract;
- curriculum audit уже упоминает `deleted products excluded`, но soft delete в траектории repo появляется только на Day 5;
- curriculum требует compound cursor `createdAt + id`, но одновременно разрешает `sortBy=name|price|createdAt`, поэтому в lesson добавлено локальное архитектурное обобщение: cursor payload хранит primary sort value плюс `createdAt + id`.

Почему инструкция построена именно так:

- Day 4 разбит по слоям, а не по endpoint-списку: boundary validation -> cursor contract -> query implementation -> cache semantics -> quality evidence -> interview artifact;
- production upgrades не вынесены в абстрактные заметки, а встроены в сами tasks, чтобы урок не был "канонический минимум отдельно, реальный production отдельно";
- явные conflict notes оставлены прямо в task-файлах, чтобы следующий автор lesson не делал вид, что в curriculum нет расхождений между идеальной и текущей локальной траекторией repo.
