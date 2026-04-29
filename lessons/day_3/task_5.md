# Day 3 · Task 5

## Цель

Написать архитектурную заметку `docs/architecture/domain-model-v1.md`.

Документ должен объяснять не только "какие модели есть", но и почему они такие.

## Файл

```txt
docs/architecture/domain-model-v1.md
```

## Минимальная структура

````md
# Domain Model v1

## Context

Mercato Pay starts with marketplace catalog data: users, sellers, categories, and products.
The first schema must support read-side catalog endpoints while keeping payment-platform data rules strict from day one.

## Entities

### User

Why it exists:

Fields:

Decisions:

### Seller

Why it exists:

Fields:

Decisions:

### Category

Why it exists:

Fields:

Decisions:

### Product

Why it exists:

Fields:

Decisions:

## Relationships

```mermaid
erDiagram
  User ||--o| Seller : owns
  Seller ||--o{ Product : lists
  Category ||--o{ Product : groups
```

## Money Rule

All money values are stored as integer minor units.

`priceCents Int` is used instead of `price Float`.

## Delete Rules

Explain cascade/restrict choices here.

## Consequences

What this schema makes easy:

What this schema intentionally does not solve yet:
````

## Что обязательно объяснить

### `User`

- Почему user отделен от seller.
- Почему `email` уникален.
- Почему seller relation optional.

### `Seller`

- Почему seller связан с user через `userId`.
- Почему `userId` unique.
- Почему seller owns products.

### `Category`

- Почему есть `slug`.
- Почему `slug` unique.
- Почему category deletion restricted once products exist.

### `Product`

- Почему `sellerId` required.
- Почему `categoryId` required.
- Почему `slug` unique.
- Почему `priceCents Int`.
- Почему `description` optional.
- Почему `stock Int`.

## Что не надо расписывать

Не превращай документ в пересказ Prisma schema построчно.

Документ должен отвечать на вопросы:

- какую проблему решает entity;
- какие trade-offs выбраны;
- что будет больно менять позже;
- что намеренно отложено.

## Отложенные решения

Зафиксируй, что v1 пока не решает:

- multi-currency pricing;
- product images;
- seller verification;
- product variants;
- audit log;
- full-text search;
- soft delete.

Это нормально для Day 3. Важно явно назвать ограничения.

## Как проверить качество документа

Документ можно считать готовым, если другой разработчик без открытия кода поймет:

- какие сущности есть;
- как они связаны;
- почему деньги хранятся в cents;
- какие delete rules выбраны;
- почему текущая схема достаточна для Day 3, но не финальна.

## Короткий чеклист

- [ ] есть entity explanation для `User`
- [ ] есть entity explanation для `Seller`
- [ ] есть entity explanation для `Category`
- [ ] есть entity explanation для `Product`
- [ ] есть ER diagram
- [ ] описано правило `priceCents Int`
- [ ] описаны delete rules
- [ ] перечислены deferred decisions
