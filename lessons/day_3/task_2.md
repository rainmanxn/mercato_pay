# Day 3 · Task 2

## Цель

Спроектировать первую доменную схему Mercato Pay: `User`, `Seller`, `Category`, `Product`.

Это не просто "создать таблицы". Нужно научиться объяснять:

- почему каждое поле существует;
- какие поля обязательные;
- где нужны foreign keys;
- почему деньги хранятся как `Int` в cents;
- какие cascade rules выбраны.

## Целевые модели

Файл:

```txt
apps/mercato-api/prisma/schema.prisma
```

Базовая схема:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  seller Seller?
}

model Seller {
  id        String   @id @default(uuid())
  userId    String   @unique
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user     User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  products Product[]
}

model Category {
  id        String   @id @default(uuid())
  slug      String   @unique
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  products Product[]
}

model Product {
  id          String   @id @default(uuid())
  sellerId    String
  categoryId  String
  slug        String   @unique
  name        String
  description String?
  priceCents  Int
  stock       Int
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  seller   Seller   @relation(fields: [sellerId], references: [id], onDelete: Restrict)
  category Category @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  @@index([sellerId])
  @@index([categoryId])
}
```

## Почему именно так

`User`:

- `email` уникален, потому что один email не должен принадлежать двум аккаунтам;
- `seller` optional, потому что не каждый пользователь продавец.

`Seller`:

- `userId` уникален, чтобы один пользователь не получил несколько seller profiles случайно;
- `onDelete: Cascade` от `User` к `Seller` допустим на раннем этапе, потому что seller profile зависит от user account.

`Category`:

- `slug` уникален, потому что позже он пригодится для URL и фильтров;
- категория может иметь много продуктов.

`Product`:

- `priceCents Int`, не `Float`, потому что деньги нельзя хранить в floating point;
- `slug` уникален, чтобы seed и будущие URL могли ссылаться на продукт стабильно;
- `sellerId` и `categoryId` обязательные, чтобы не было товаров без продавца или категории;
- `onDelete: Restrict`, чтобы случайно не удалить продавца или категорию вместе с продуктами;
- indexes на FK нужны, потому что по ним будут частые queries.

## Важное правило про деньги

Плохо:

```prisma
price Float
```

Хорошо:

```prisma
priceCents Int
```

Причина: floating point не представляет десятичные деньги точно. Для платежной платформы это недопустимо.

## Как проверить

После изменения schema:

```bash
pnpm --filter mercato-api exec prisma format
pnpm --filter mercato-api exec prisma validate
```

## Короткий чеклист

- [ ] есть `User`
- [ ] есть `Seller`
- [ ] есть `Category`
- [ ] есть `Product`
- [ ] все модели имеют `createdAt` и `updatedAt`
- [ ] money field называется `priceCents` и имеет тип `Int`
- [ ] `Product.slug` уникален
- [ ] FK связи заданы явно
- [ ] cascade rules выбраны осознанно
- [ ] добавлены indexes на `Product.sellerId` и `Product.categoryId`
