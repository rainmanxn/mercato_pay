# Day 5 · Task 3

## Цель

Подготовить data model к безопасным seller-мутатциям: добавить soft delete, ввести DB-level constraints и сразу обновить read-side, чтобы удаленные товары не продолжали возвращаться публичным API.

После этой задачи должно появиться:

- поле `deletedAt` в `Product`;
- migration для soft delete;
- `CHECK` constraints на неотрицательные `priceCents` и `stock`;
- обновленные read queries, которые скрывают soft-deleted товары;
- понятное правило, почему service validation без DB protection недостаточна.

## Почему это нужно сделать до write handlers

Если сначала реализовать `DELETE` как hard delete, а потом вспоминать про audit trail и восстановление данных, придется переписывать поведение уже работающего API.

Если сначала написать write-side без DB constraints, то сервер может быть «аккуратным», а база — нет. Любой баг, seed, ad-hoc script или raw SQL сможет записать отрицательный `stock` или `priceCents`.

База данных — это последняя линия защиты данных. Поэтому Day 5 добавляет ограничения не только в код, но и в саму схему хранения.

## Что нужно понять перед началом

### Что такое soft delete

Soft delete — это не удаление строки из таблицы, а пометка вида:

```txt
deletedAt = текущая дата и время
```

Плюсы:

- остается история;
- можно расследовать инциденты;
- не ломаются внешние ссылки и возможные будущие связи.

Минус один, но важный: теперь все read-запросы должны помнить, что «живой продукт» — это продукт с `deletedAt = null`.

### Почему DB constraints нужны, если уже есть Zod

Zod защищает HTTP-вход.

Но в базу данные попадают не только через HTTP. Есть ещё:

- seed scripts;
- тестовые helper-ы;
- внутренние сервисы;
- ручные SQL-операции.

Поэтому правило «`stock >= 0`» должно жить и в API, и в БД.

## Шаг 1. Добавь `deletedAt` в Prisma schema

Открой:

```txt
apps/mercato-api/prisma/schema.prisma
```

И добавь в `model Product` новое поле:

```prisma
deletedAt DateTime?
```

Самый понятный вариант — поставить его рядом с `stock`, `createdAt`, `updatedAt`, чтобы все поля жизненного цикла лежали рядом.

Пример:

```prisma
model Product {
  id          String   @id @default(uuid())
  sellerId    String
  categoryId  String
  slug        String   @unique
  name        String
  description String?
  priceCents  Int
  currency    String   @default("USD")
  stock       Int
  deletedAt   DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## Шаг 2. Создай migration в режиме `--create-only`

Это важный момент. Нам нужно не просто сгенерировать миграцию, а **успеть вручную дописать SQL constraints до её применения**.

Поэтому используй такую команду:

```bash
pnpm --filter mercato-api exec prisma migrate dev --create-only --name add-product-soft-delete
```

Почему не обычный `migrate dev` сразу:

- обычная команда и создаст, и применит миграцию;
- а нам нужно сначала открыть `migration.sql`, дописать туда `CHECK` constraints и только потом применять.

## Шаг 3. Открой `migration.sql` и допиши constraints

Prisma создаст новую папку в `apps/mercato-api/prisma/migrations/...`.

Внутри будет `migration.sql`. Там уже будет SQL на добавление `deletedAt`. В этот же файл нужно вручную добавить ограничения:

```sql
ALTER TABLE "Product"
ADD CONSTRAINT "Product_priceCents_non_negative"
CHECK ("priceCents" >= 0);

ALTER TABLE "Product"
ADD CONSTRAINT "Product_stock_non_negative"
CHECK ("stock" >= 0);
```

### Почему это безопасно для текущих данных

В текущем seed все `priceCents` и `stock` уже неотрицательные. Значит constraint не сломает существующие строки.

## Шаг 4. Примени migration

После ручного редактирования SQL можно применять pending migration:

```bash
pnpm --filter mercato-api exec prisma migrate dev
```

Prisma увидит, что migration уже лежит на диске, и применит её.

### Если ты уже случайно применил «неполную» миграцию

Для учебного локального проекта самый простой честный путь — сбросить локальную БД и применить миграции заново:

```bash
pnpm --filter mercato-api exec prisma migrate reset
```

Почему это лучший совет именно здесь:

- это учебная среда, а не production;
- не нужно объяснять новичку сложный manual repair потока миграций;
- ты точно получаешь базу в ожидаемом состоянии.

## Шаг 5. Обнови read-side query для списка

После появления `deletedAt` read-side должен считать живыми только строки с `deletedAt: null`.

В `apps/mercato-api/src/modules/products/products.query.ts` найди место, где собирается базовый массив условий, и добавь туда фильтр `deletedAt: null`.

Идея такая:

```ts
const and: Prisma.ProductWhereInput[] = [{ deletedAt: null }];
```

А затем поверх этого базового условия уже добавляются все остальные filters (`search`, `category`, `seller`, `price` и т.д.).

## Шаг 6. Обнови read-side query для одного товара

В `products.service.ts` нынешний `getProductById()` использует `findUnique({ where: { id } })`.

После soft delete этого уже недостаточно, потому что нам нужно фильтровать и по `id`, и по `deletedAt`.

Значит метод нужно перевести на `findFirst`:

```ts
async getProductById(id: string): Promise<PublicProductRecord> {
  const product = await this.db.product.findFirst({
    where: { id, deletedAt: null },
    select: productPublicSelect,
  });

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  return mapProductToPublicRecord(product);
}
```

### Почему не `findUnique`

Потому что `findUnique` принимает только уникальные поля. Он не умеет «уникальное поле + дополнительный фильтр». Для soft delete здесь честнее использовать `findFirst`.

## Шаг 7. Осознанно выбери поведение `slug` после soft delete

В текущем проекте `slug` уже объявлен как `@unique`.

Значит после soft delete есть два пути:

1. оставить все как есть — удаленный товар навсегда резервирует этот `slug`;
2. усложнить схему и сделать уникальность только среди «живых» строк.

Для Day 5 лучше выбрать первый вариант.

Почему:

- он проще для новичка;
- не требует partial unique index;
- не раздувает задачу миграциями.

### Что такое partial unique index

Это индекс, который обеспечивает уникальность только для строк, подходящих под условие, например:

```sql
deletedAt IS NULL
```

То есть одинаковые `slug` разрешены для удаленных строк, но запрещены среди активных. Это полезно, но для Day 5 не обязательно.

## Подводные камни

### Ошибка 1. Генерировать и сразу применять миграцию обычным `migrate dev`

Тогда ты не успеешь дописать `CHECK` constraints в тот же migration SQL.

### Ошибка 2. Добавить `deletedAt`, но забыть про read-side

В таком случае delete endpoint будет «работать», а публичный каталог все равно будет показывать удаленные товары.

### Ошибка 3. Пытаться «дочинить» уже примененную локальную миграцию через абстрактные команды

Для учебного сценария здесь проще и безопаснее сделать `migrate reset`, чем путать новичка в repair-процедурах.

## Как проверить

После миграции и правок read-side:

1. Prisma schema содержит `deletedAt`.
2. В SQL migration есть оба `CHECK` constraint.
3. `GET /api/v1/products` не возвращает soft-deleted строки.
4. `GET /api/v1/products/:id` возвращает `404`, если у строки `deletedAt` уже заполнен.
5. Seed продолжает работать.

Проверочные команды:

```bash
pnpm --filter mercato-api exec prisma migrate status
pnpm --filter mercato-api exec prisma db seed
pnpm --filter mercato-api type-check
```

## Короткий чеклист

- [ ] в `Product` добавлен `deletedAt`
- [ ] migration создан через `--create-only`
- [ ] в `migration.sql` вручную добавлены `CHECK` constraints
- [ ] pending migration применена только после ручной правки SQL
- [ ] list endpoint фильтрует `deletedAt: null`
- [ ] detail endpoint тоже скрывает soft-deleted товар
- [ ] решение по `slug` после soft delete выбрано и зафиксировано
