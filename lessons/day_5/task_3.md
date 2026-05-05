# Day 5 · Task 3

## Цель

Подготовить write-side data model к безопасным мутациям: добавить soft delete, ввести минимальные DB constraints и не сломать уже существующий read-side Day 4.

После этой задачи должно появиться:

- `deletedAt` в `Product`;
- migration для soft delete;
- DB-level защита от отрицательного `stock` и невалидной цены;
- обновленные read queries, которые не возвращают deleted products;
- понимание, почему service validation без DB constraints недостаточна.

## Почему это важно до написания write handlers

Если сначала написать `DELETE` как hard delete, потом будет больно откатываться:

- потеря audit trail;
- сложнее дебажить “куда пропал товар”;
- могут ломаться ссылки и будущие связи;
- read-side придется потом переделывать повторно.

Если сначала написать write API без DB-level invariants:

- сервис может защитить happy path;
- но любая ошибка в другом коде, seed, script или raw SQL обойдет эти проверки;
- база перестанет быть последней линией защиты данных.

## Что именно нужно сделать

### 1. Обнови Prisma schema

Файл:

```txt
apps/mercato-api/prisma/schema.prisma
```

Добавь в `Product`:

```prisma
deletedAt DateTime?
```

Day 5 также требует groundwork под write safety. Поэтому разумно одновременно проверить:

- `priceCents` не должен быть отрицательным;
- `stock` не должен быть отрицательным;
- `currency` должна быть нормализована, например `USD`.

Часть из этого Prisma schema выражает слабо, поэтому не бойся использовать SQL внутри migration.

### 2. Создай migration для soft delete

Команда:

```bash
pnpm --filter mercato-api exec prisma migrate dev --name add-product-soft-delete
```

Потом обязательно проверь SQL.

Ожидаемая основа:

```sql
ALTER TABLE "Product" ADD COLUMN "deletedAt" TIMESTAMP(3);
```

### 3. Добавь DB-level constraints

Это уже Production Upgrade, и его нельзя игнорировать.

Если Prisma не выражает нужные правила declaratively, открой сгенерированный SQL migration и добавь `CHECK` constraints руками.

Направление:

```sql
ALTER TABLE "Product"
ADD CONSTRAINT "Product_priceCents_non_negative"
CHECK ("priceCents" >= 0);

ALTER TABLE "Product"
ADD CONSTRAINT "Product_stock_non_negative"
CHECK ("stock" >= 0);
```

Для currency можно выбрать прагматичный минимум:

- либо оставить service-level `length(3)` + uppercase normalization;
- либо добавить DB check на длину / uppercase pattern, если это удобно в SQL.

Если добавляешь DB check на currency, обязательно объясни в комментарии задания или docs, зачем именно он нужен.

### 4. Обнови read-side Day 4

После появления `deletedAt` все read queries продуктов должны исключать soft-deleted rows.

Это касается:

- list endpoint;
- product detail;
- любых helper queries, которые ищут продукт по `id`.

Практически это значит:

- `buildProductsWhere()` должен добавлять `deletedAt: null`;
- `getProductById()` больше не должен находить soft-deleted rows;
- ownership helper Day 5 тоже должен работать только по live product, если это соответствует контракту.

Почему важно сделать это сейчас:

- иначе delete endpoint “успешно удалит” товар, но read API продолжит его отдавать;
- checkpoint Day 5 требует именно soft delete с исключением из GET endpoints.

### 5. Продумай уникальность `slug` после soft delete

Это production-relevant вопрос, который лучше решить сразу.

Есть два подхода:

1. Удаленный продукт навсегда блокирует тот же `slug`.
2. После soft delete seller может создать новый продукт с тем же `slug`.

Для текущего дня безопаснее оставить поведение как есть: `slug` остается глобально уникальным даже после soft delete.

Почему это нормальный первый шаг:

- проще реализовать;
- не требует partial unique index;
- уменьшает количество миграционных решений в один день.

Если хочешь ослабить правило позже, это уже отдельная миграция и отдельный trade-off.

> **Что такое partial unique index?** — Это индекс, который обеспечивает уникальность только для строк, удовлетворяющих условию. Например: `slug` уникален только среди `deletedAt IS NULL` (то есть живых записей). Удаленные могут иметь тот же slug. Это полезно, но требует raw SQL миграции, которую Prisma не генерирует автоматически. Для Day 5 это не нужно — просто знай, что такое существует.

## Важное замечание про state machine

Production Upgrade V2 просит заложить pattern `active | inactive | deleted`.

Для текущего repo разумный минимальный вариант:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

Сделай маленький helper или type alias, который уже сейчас различает:

- active
- inactive
- deleted

Даже если в БД пока физически хранится только `deletedAt`, сам pattern можно зафиксировать в коде и документации.

## Как проверить

- migration успешно применяется;
- `GET /api/v1/products` больше не возвращает soft-deleted товары;
- `GET /api/v1/products/:id` дает 404 на soft-deleted товар;
- отрицательный `stock` или `priceCents` не проходят не только через service, но и на уровне БД;
- существующий seed и Day 4 read-side не ломаются.

## Короткий чеклист

- [ ] `Product.deletedAt` добавлен в Prisma schema
- [ ] migration создана и проверена
- [ ] DB constraints на non-negative price/stock добавлены
- [ ] read-side фильтрует `deletedAt: null`
- [ ] поведение `slug` после soft delete осознанно выбрано и задокументировано

---

## Подсказка: полная реализация

### 1. Изменение в `apps/mercato-api/prisma/schema.prisma`

Найди модель `Product` и добавь одно поле перед закрывающей скобкой:

```prisma
model Product {
  id          String    @id @default(uuid())
  sellerId    String
  categoryId  String
  slug        String    @unique
  name        String
  description String?
  priceCents  Int
  currency    String    @default("USD")
  stock       Int
  deletedAt   DateTime?           // <-- ДОБАВИТЬ ЭТО
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  seller   Seller   @relation(fields: [sellerId], references: [id], onDelete: Restrict)
  category Category @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  @@index([sellerId])
  @@index([categoryId])
  @@index([createdAt, id])
  @@index([priceCents, createdAt, id])
  @@index([name, createdAt, id])
}
```

### 2. Создать migration

```bash
pnpm --filter mercato-api exec prisma migrate dev --name add-product-soft-delete
```

После этого Prisma создаст файл миграции в `prisma/migrations/`.

### 3. Добавить CHECK constraints вручную в SQL миграции

Открой только что созданный файл миграции (путь вида `prisma/migrations/TIMESTAMP_add_product_soft_delete/migration.sql`).

Допиши в конец файла:

```sql
ALTER TABLE "Product"
ADD CONSTRAINT "Product_priceCents_non_negative"
CHECK ("priceCents" >= 0);

ALTER TABLE "Product"
ADD CONSTRAINT "Product_stock_non_negative"
CHECK ("stock" >= 0);
```

Затем примени вручную (если migrate dev уже запускался без constraints):

```bash
pnpm --filter mercato-api exec prisma migrate resolve --applied MIGRATION_NAME
# или просто пересоздай БД:
pnpm --filter mercato-api exec prisma migrate reset
```

### 4. Обновить `buildProductsWhere` в `products.query.ts`

Найди строку:

```ts
const and: Prisma.ProductWhereInput[] = [];
```

Замени на:

```ts
const and: Prisma.ProductWhereInput[] = [{ deletedAt: null }];
```

Это единственное изменение — все остальные filters добавляются поверх этого базового условия.

### 5. Обновить `getProductById` в `products.service.ts`

`findUnique` не поддерживает дополнительные фильтры (только поля с `@unique`). Нужно заменить на `findFirst`:

```ts
async getProductById(id: string): Promise<PublicProductRecord> {
  const product = await this.db.product.findFirst({
    where: { id, deletedAt: null },   // findFirst вместо findUnique
    select: productPublicSelect,
  });
  if (!product) throw new NotFoundError('Product not found');
  return mapProductToPublicRecord(product);
}
```
