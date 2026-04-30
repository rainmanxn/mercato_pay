# Day 3 · Task 1

> Day 3 canonical task. After this task, do Task 1.1 before treating Docker config as final: credentials must come from env, not stay hardcoded in `docker-compose.yml`.

## Цель

Поднять локальный PostgreSQL 16 и подготовить Prisma в `apps/mercato-api`.

После этой задачи в проекте должны появиться:

- `docker-compose.yml` в корне;
- Prisma CLI и Prisma Client в `apps/mercato-api`;
- PostgreSQL driver adapter for Prisma 7;
- `apps/mercato-api/prisma/schema.prisma`;
- `DATABASE_URL` как обязательная переменная окружения;
- понятная команда для запуска локальной БД.

## Почему начинаем с инфраструктуры

До Day 3 `products` и `categories` живут в памяти процесса. Это нормально для HTTP contract, но это не backend-система.

PostgreSQL меняет модель мышления:

- данные переживают restart Node.js процесса;
- schema становится частью контракта;
- связи между сущностями проверяет база;
- миграции становятся историей изменений проекта.

## Шаги

### 1. Создай `docker-compose.yml`

Файл:

```txt
docker-compose.yml
```

Минимальная конфигурация:

```yaml
services:
  postgres:
    image: postgres:16
    container_name: mercato-pay-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: mercato
      POSTGRES_PASSWORD: mercato
      POSTGRES_DB: mercato_pay
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U mercato -d mercato_pay"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  postgres_data:
```

Почему так:

- PostgreSQL version фиксирована на `16`;
- volume сохраняет данные между рестартами контейнера;
- healthcheck помогает понять, когда БД готова принимать подключения.

### 2. Добавь Prisma зависимости

Команды:

```bash
pnpm --filter mercato-api add @prisma/client
pnpm --filter mercato-api add @prisma/adapter-pg pg
pnpm --filter mercato-api add -D prisma
```

Почему так:

- `@prisma/client` нужен runtime-коду API;
- Prisma 7 for PostgreSQL requires `@prisma/adapter-pg` and `pg` for real runtime queries;
- `prisma` CLI нужен для schema, migrations и generate.

### 3. Инициализируй Prisma

Команда:

```bash
pnpm --filter mercato-api exec prisma init --datasource-provider postgresql
```

Ожидаемо появится:

```txt
apps/mercato-api/prisma/schema.prisma
```

Если Prisma создаст `.env`, проверь, что secrets не коммитятся. Для учебного проекта можно держать локальный `.env`, но в git должен попадать только безопасный пример, например `.env.example`.

После `init` сразу проверь `apps/mercato-api/prisma.config.ts` и добавь seed command в `migrations.seed`, например:

```ts
migrations: {
  path: "prisma/migrations",
  seed: "node --import tsx src/db/seed.ts",
}
```

### 4. Обнови env schema

Файл:

```txt
apps/mercato-api/src/config/env.ts
```

Добавь:

```ts
DATABASE_URL: z.string().url(),
```

Почему так:

- приложение должно падать при старте, если DB connection string не задан;
- плохая конфигурация должна ломаться сразу, а не во время первого запроса.

### 5. Добавь пример env

Файл:

```txt
apps/mercato-api/.env.example
```

Пример:

```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug
DATABASE_URL=postgresql://mercato:mercato@localhost:5432/mercato_pay?schema=public
```

Почему так:

- новым разработчикам не нужно угадывать переменные;
- реальные `.env` и secrets не должны попадать в git.

### 6. Создай локальный `.env`

Файл:

```txt
apps/mercato-api/.env
```

Содержимое можно взять из `.env.example`.

Важно:

- `.env` нужен локально, потому что после добавления `DATABASE_URL` приложение будет падать без этой переменной;
- `.env` не должен попадать в git;
- `.env.example` можно коммитить, потому что в нем только безопасные локальные значения.

## Как проверить

Запусти БД:

```bash
docker compose up -d
```

Проверь статус:

```bash
docker compose ps
```

Проверь Prisma:

```bash
pnpm --filter mercato-api exec prisma validate
pnpm type-check
```

## Короткий чеклист

- [ ] `docker-compose.yml` создан в корне
- [ ] PostgreSQL 16 запускается через `docker compose up -d`
- [ ] `@prisma/client` установлен как dependency API
- [ ] `@prisma/adapter-pg` и `pg` установлены для Prisma 7 runtime
- [ ] `prisma` установлен как devDependency API
- [ ] `schema.prisma` создан
- [ ] `DATABASE_URL` валидируется через Zod
- [ ] `.env.example` содержит безопасный пример подключения
- [ ] локальный `.env` создан и не будет коммититься
