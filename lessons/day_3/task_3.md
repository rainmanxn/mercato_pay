# Day 3 · Task 3

## Цель

Создать первую migration и seed script, чтобы локальная база получила реальные данные.

После этой задачи:

- schema применена в PostgreSQL;
- Prisma Client сгенерирован;
- в базе есть 1 seller, 3 categories и 12 products;
- seed можно запускать повторно без дублей.

## Шаги

### 1. Запусти PostgreSQL

```bash
docker compose up -d
```

Проверь:

```bash
docker compose ps
```

### 2. Создай первую migration

Команда:

```bash
pnpm --filter mercato-api exec prisma migrate dev --name init
```

Ожидаемо:

```txt
apps/mercato-api/prisma/migrations/
```

Почему migration должна быть в git:

- это audit trail изменений схемы;
- другой разработчик сможет применить ту же структуру БД;
- production использует existing migrations, а не "магическое состояние локальной базы".

### 3. Создай seed script

Файл:

```txt
apps/mercato-api/src/db/seed.ts
```

Смысл seed:

- создать одного user;
- создать seller profile для него;
- создать 3 categories;
- создать 12 products;
- использовать `upsert` по уникальным ключам, чтобы повторный запуск не плодил дубли.

Скелет:

```ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: "seller@mercato.dev" },
    update: {},
    create: {
      email: "seller@mercato.dev",
      name: "Demo Seller Owner",
    },
  });

  const seller = await prisma.seller.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      name: "Mercato Demo Shop",
    },
  });

  const drinks = await prisma.category.upsert({
    where: { slug: "drinks" },
    update: {},
    create: { slug: "drinks", name: "Drinks" },
  });

  const products = [
    {
      slug: "ethiopian-filter-coffee",
      name: "Ethiopian Filter Coffee",
      description: "Bright single-origin filter coffee.",
      priceCents: 1500,
      stock: 25,
      categoryId: drinks.id,
    },
    // Add 11 more products across all 3 categories.
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: {
        ...product,
        sellerId: seller.id,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
```

На Day 3 можно использовать `console.error` только в seed script catch block, потому что это one-off CLI script, не production request handling.

### 4. Подключи seed command

Файл:

```txt
apps/mercato-api/package.json
```

Добавь Prisma seed config:

```json
{
  "prisma": {
    "seed": "tsx src/db/seed.ts"
  }
}
```

### 5. Запусти seed

```bash
pnpm --filter mercato-api exec prisma db seed
```

Проверь данные:

```bash
pnpm --filter mercato-api exec prisma studio
```

Если не хочешь открывать UI, можно временно проверить через Prisma script или `psql`, но Prisma Studio проще для Day 3.

## Seed rules

- Не используй random names для ключевых seed данных.
- Используй стабильные `slug` значения для products.
- Не создавай prices через `Float`.
- Все prices должны быть `priceCents`.
- Seed должен быть repeatable.
- Seed не должен зависеть от порядка предыдущих ручных действий.

## Как проверить

```bash
pnpm --filter mercato-api exec prisma validate
pnpm --filter mercato-api exec prisma migrate status
pnpm --filter mercato-api exec prisma db seed
```

## Короткий чеклист

- [ ] migration `init` создана
- [ ] Prisma Client generated
- [ ] `src/db/seed.ts` создан
- [ ] seed создает 1 seller
- [ ] seed создает 3 categories
- [ ] seed создает 12 products
- [ ] products создаются через stable unique `slug`
- [ ] seed можно запустить дважды без дублей
