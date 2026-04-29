# Day 3 · Task 1.1

> Local Quality Addendum - not a separate canonical Build Delta item in `CURRICULUM.md` v3.
>
> This task strengthens Day 3 setup by removing hardcoded local DB credentials from Docker Compose examples.

## Цель

Убрать hardcoded login/password/database name из `docker-compose.yml` и настроить их через env.

После этой задачи credentials для локальной БД должны быть организованы так:

- root `.env.example` — значения для `docker compose`;
- локальный root `.env` — реальные значения для запуска контейнера;
- `apps/mercato-api/.env.example` — пример `DATABASE_URL` для приложения;
- `apps/mercato-api/.env` — локальный runtime env для API.

## Почему это лучше

Если логин/пароль зашиты прямо в `docker-compose.yml`, появляется дублирование:

- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` внутри compose;
- те же данные ещё раз внутри `DATABASE_URL`.

Это неудобно:

- легко случайно поменять одно место и забыть второе;
- конфигурация становится менее переносимой;
- проект хуже готов к staging/prod мышлению.

Для Day 3 не нужен секрет-менеджер, но нужен хотя бы аккуратный env-based config.

## Как разделяем ответственность

### Root `.env`

Нужен для `docker compose`.

Там хранятся:

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `POSTGRES_PORT`

### API `.env`

Нужен для Node.js/Prisma приложения.

Там хранятся:

- `NODE_ENV`
- `PORT`
- `LOG_LEVEL`
- `DATABASE_URL`

Важно: `docker compose` сам по себе не собирает `DATABASE_URL` для приложения. Это отдельная ответственность app runtime.

## Шаги

### 1. Создай root `.env.example`

Файл:

```txt
.env.example
```

Пример:

```env
POSTGRES_USER=mercato
POSTGRES_PASSWORD=mercato
POSTGRES_DB=mercato_pay
POSTGRES_PORT=5432
```

Почему так:

- это безопасный шаблон для локального окружения;
- новый разработчик сразу видит, какие переменные нужны контейнеру PostgreSQL.

### 2. Создай локальный root `.env`

Файл:

```txt
.env
```

На локальной машине можно использовать те же значения, что и в `.env.example`.

Важно:

- `.env` в корне нужен именно для `docker compose`;
- этот файл не должен коммититься.

### 3. Обнови `docker-compose.yml`

Файл:

```txt
docker-compose.yml
```

Вместо hardcoded значений используй:

```yaml
services:
  postgres:
    image: postgres:16
    container_name: mercato-pay-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    ports:
      - "${POSTGRES_PORT}:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  postgres_data:
```

Почему так:

- compose получает credentials из env;
- порт тоже можно менять без правки yaml;
- `healthcheck` использует те же данные, что и сам контейнер.

### 4. Обнови `apps/mercato-api/.env.example`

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

Пока `DATABASE_URL` можно оставить строкой целиком.

Почему не разбиваем приложение на `DB_USER`, `DB_PASSWORD`, `DB_NAME` прямо сейчас:

- Prisma ожидает `DATABASE_URL`;
- для Day 3 одна connection string проще;
- главное сейчас — не дублировать credentials внутри `docker-compose.yml`.

### 5. Согласуй root env и app env

Проверь, что:

- `POSTGRES_USER` из root `.env` совпадает с user внутри `DATABASE_URL`;
- `POSTGRES_PASSWORD` совпадает с password внутри `DATABASE_URL`;
- `POSTGRES_DB` совпадает с db name внутри `DATABASE_URL`;
- `POSTGRES_PORT` совпадает с портом внутри `DATABASE_URL`.

Это ручная, но важная проверка.

## Как проверить

### 1. Перезапусти compose

```bash
docker compose down
docker compose up -d
```

### 2. Проверь, что postgres поднялся

```bash
docker compose ps
```

### 3. Проверь, что Prisma видит БД

```bash
pnpm --filter mercato-api exec prisma validate
```

Если schema уже есть:

```bash
pnpm --filter mercato-api exec prisma migrate status
```

## Короткий чеклист

- [ ] root `.env.example` создан
- [ ] root `.env` создан локально
- [ ] `docker-compose.yml` больше не хранит hardcoded DB credentials
- [ ] `POSTGRES_*` читаются из env
- [ ] `apps/mercato-api/.env.example` содержит `DATABASE_URL`
- [ ] root env и `DATABASE_URL` согласованы между собой
- [ ] `docker compose up -d` работает с env-based config
