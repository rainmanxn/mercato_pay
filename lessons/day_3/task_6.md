# Day 3 · Task 6

## Цель

Выполнить Boss Fight Day 3: добавить required `currency` column к `Product` без поломки seed data и описать production migration strategy.

Это первая задача про изменение уже существующей схемы.

## Контекст

После Task 2 и Task 3 таблица `Product` уже существует и в ней есть seed data.

Если просто добавить required field без default, migration может сломаться, потому что PostgreSQL не знает, какое значение поставить существующим строкам.

## Что нужно сделать

Добавить в `Product`:

```prisma
currency String @default("USD")
```

Почему `String`, а не enum на Day 3:

- curriculum требует `String`;
- enum можно добавить позже, когда появятся реальные currency rules;
- сейчас цель — понять safe required column migration.

## Шаги

### 1. Обнови Prisma schema

Файл:

```txt
apps/mercato-api/prisma/schema.prisma
```

Добавь поле:

```prisma
model Product {
  // ...
  priceCents Int
  currency   String @default("USD")
  stock      Int
  // ...
}
```

Почему нужен default:

- existing seed rows получают `"USD"`;
- migration может примениться без ручного backfill на локальной базе;
- новые products тоже получают default, если currency явно не задана.

### 2. Создай migration

Команда:

```bash
pnpm --filter mercato-api exec prisma migrate dev --name add-product-currency
```

Проверь сгенерированный SQL.

Ожидаемый смысл:

```sql
ALTER TABLE "Product" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD';
```

### 3. Обнови seed

Файл:

```txt
apps/mercato-api/src/db/seed.ts
```

Даже если DB default уже есть, в seed лучше явно указывать:

```ts
currency: "USD",
```

Почему так:

- seed документирует бизнес-ожидание;
- если default позже изменится, seed останется предсказуемым;
- тестовые данные должны быть явными.

### 4. Проверь API response

После migration и seed:

```bash
pnpm --filter mercato-api exec prisma db seed
pnpm --filter mercato-api dev
```

Команда `dev` держит процесс запущенным. `curl` выполняй во втором терминале.

Проверь:

```bash
curl -i http://localhost:3000/api/v1/products
```

Ожидаемо products содержат:

```json
{
  "priceCents": 1500,
  "currency": "USD"
}
```

## Production migration note

Добавь в `docs/architecture/domain-model-v1.md` раздел:

```md
## Production Migration Note: Product.currency

For a large production table, adding a required column should be done in phases:

1. Add the column as nullable or with a safe default.
2. Backfill existing rows in batches.
3. Verify every row has a currency.
4. Add the NOT NULL constraint.
5. Update application code to require or emit the field consistently.

This avoids long locks and avoids breaking existing rows during deploy.
```

Почему так:

- локальная migration может быть простой;
- production migration должна учитывать locks, table size и rollout order.

## Финальная проверка Day 3

```bash
docker compose up -d
pnpm --filter mercato-api exec prisma validate
pnpm --filter mercato-api exec prisma migrate status
pnpm --filter mercato-api exec prisma db seed
pnpm type-check
pnpm --filter mercato-api build
```

Запусти API в отдельном терминале:

```bash
pnpm --filter mercato-api dev
```

Проверь endpoints:

```bash
curl -i http://localhost:3000/api/v1/products
curl -i http://localhost:3000/api/v1/categories
```

## Короткий чеклист

- [ ] `Product.currency` добавлен
- [ ] migration создана
- [ ] seed явно задает `currency: "USD"`
- [ ] products API возвращает currency
- [ ] `domain-model-v1.md` объясняет safe production migration
- [ ] можно объяснить, почему required column на populated table опасен без strategy
