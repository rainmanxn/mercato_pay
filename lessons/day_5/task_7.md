# Day 5 · Task 7

## Цель

Добавить доказательства корректности и документацию write-side: тесты на ownership secrecy, smoke-check write flow и `docs/architecture/write-side-rules.md`.

После этой задачи Day 5 должен быть закрыт не только кодом, но и объяснением:

- почему `404` безопаснее `403` для ownership violations;
- как работает soft delete;
- почему write DTO whitelist обязателен;
- как проверять write-side после deploy или refactor.

## Почему документация и тесты здесь обязательны

Write-side без доказательств качества опаснее read-side:

- баг виден позже;
- откатить последствия тяжелее;
- security regressions могут жить тихо;
- “у меня локально получилось” ничего не доказывает.

Production Upgrade Day 5 прямо требует tests proving:

- другой seller получает тот же `404`, что и при отсутствии продукта.

Это нужно не описать словами, а реально зафиксировать тестом.

## Что именно нужно сделать

### 1. Добавь HTTP tests на seller write endpoints

Практичное место:

```txt
apps/mercato-api/src/modules/products/products.write.http.test.ts
```

**Скелет файла с импортами** (адаптируй под свой test framework — здесь Vitest + supertest):

```ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../app';            // твой Express app
import { prisma } from '../../db/prisma';  // для setup/teardown

// Тестовые данные — создаем до тестов, удаляем после
let sellerAId: string;
let sellerBId: string;
let categoryId: string;

beforeAll(async () => {
  // Создать двух продавцов в тестовой БД
  const sellerA = await prisma.user.create({ data: { name: 'Seller A', email: 'a@test.com', role: 'SELLER' } });
  const sellerB = await prisma.user.create({ data: { name: 'Seller B', email: 'b@test.com', role: 'SELLER' } });
  const category = await prisma.category.create({ data: { slug: 'test-cat', name: 'Test Category' } });

  sellerAId = sellerA.id;
  sellerBId = sellerB.id;
  categoryId = category.id;
});

afterAll(async () => {
  // Очистить тестовые данные
  await prisma.product.deleteMany();
  await prisma.user.deleteMany({ where: { email: { in: ['a@test.com', 'b@test.com'] } } });
  await prisma.category.deleteMany({ where: { slug: 'test-cat' } });
});

describe('POST /api/v1/seller/products', () => {
  it('seller can create product', async () => {
    const res = await request(app)
      .post('/api/v1/seller/products')
      .set('x-seller-id', sellerAId)
      .send({
        categoryId,
        slug: 'test-product',
        name: 'Test Product',
        priceCents: 1000,
        currency: 'USD',
        stock: 10,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe('test-product');
  });
});
```

Минимальная матрица тестов:

- create product happy path;
- PATCH general update happy path;
- PATCH stock happy path;
- DELETE soft delete happy path;
- owner mismatch -> `404`;
- nonexistent product -> `404`;
- owner mismatch response body по смыслу не отличается от nonexistent;
- negative stock -> `422`;
- deleted product disappears from read endpoints.

### 2. Отдельно докажи ownership secrecy

Это главный security test дня.

Нужны минимум два сценария:

1. seller A пытается обновить product seller B;
2. seller A пытается обновить несуществующий `productId`.

В обоих случаях тест должен проверять:

- одинаковый HTTP status `404`;
- одинаковый error code;
- отсутствие утечки “resource exists but forbidden”.

Если response message отличается, это тоже нужно осознанно оценить.

Идеальный минимум:

```ts
expect(foreignResponse.status).toBe(404);
expect(missingResponse.status).toBe(404);
expect(foreignResponse.body.error.code).toBe(missingResponse.body.error.code);
```

### 3. Прогони write flow end-to-end

Руками или тестом полезно пройти последовательность:

1. seller создает продукт;
2. seller меняет название;
3. seller меняет stock;
4. seller удаляет продукт;
5. product detail теперь дает `404`;
6. catalog list больше не показывает этот товар.

Это лучший smoke path Day 5.

### 4. Создай `docs/architecture/write-side-rules.md`

Файл:

```txt
docs/architecture/write-side-rules.md
```

Создай файл с этой структурой и **заполни каждую секцию** — ниже в §5 написано что именно. Секции не должны оставаться пустыми:

````md
# Write-Side Rules

## Context

Day 5 introduces seller-owned product mutations.

## Why Ownership Checks Live in the Service Layer

<!-- Заполни согласно §5 ниже -->

## Why 404 Is Safer Than 403 for Ownership Violations

<!-- Заполни согласно §5 ниже -->

## DTO Whitelist Rule

<!-- Заполни согласно §5 ниже -->

## PATCH Semantics

<!-- Заполни согласно §5 ниже -->

## Soft Delete Rule

<!-- Заполни согласно §5 ниже -->

## Stock Update Rule

<!-- Заполни согласно §5 ниже -->

## Audit Log Rule

<!-- Заполни согласно §5 ниже -->

## Operational Smoke Checklist

<!-- Список шагов из §6 ниже -->

## Interview Answers

<!-- 3–5 вопросов которые могут спросить на интервью по этой теме, и твои ответы -->
````

### 5. Что обязательно объяснить в документе

#### Почему `404` безопаснее `403`

Прямо и человеческим языком:

- `403` подтверждает, что resource существует;
- `404` скрывает эту информацию;
- для чужого ресурса API должен быть indistinguishable от missing resource;
- это снижает риск enumeration.

#### Почему ownership check живет в service layer

- middleware часто знает только “кто пользователь”, но не знает конкретный resource;
- если ownership logic размазана по handlers, ее легко забыть;
- сервис — это место, где уже есть и resource, и actor, и business operation.

#### Почему whitelist важнее, чем просто Zod parse

- transport validation не равна persistence mapping;
- Prisma `data` должен строиться явно;
- иначе write contract зависит от формы клиентского body.

#### Как работает soft delete

- строка остается в БД;
- `deletedAt` помечает удаление;
- read-side фильтрует такие записи;
- это дает audit trail и снижает риск irreversible loss.

### 6. Добавь operational checklist

В docs полезно зафиксировать короткий smoke protocol после deploy:

1. создать seller product;
2. обновить name;
3. обновить stock;
4. удалить продукт;
5. проверить, что detail endpoint вернул `404`;
6. проверить логи по `requestId`.

Это делает lesson полезным не только для учебы, но и для production-thinking.

## Как проверить

- тесты реально покрывают owner mismatch vs missing;
- write-side smoke path проходит;
- `write-side-rules.md` создан и объясняет не только “что сделали”, но и “почему так безопаснее”;
- Day 5 Boss Fight можно защитить устно без подглядывания в код.

## Короткий чеклист

- [ ] есть tests на create/update/stock/delete
- [ ] есть tests на owner mismatch vs missing product
- [ ] negative stock покрыт тестом
- [ ] soft delete отражается в read endpoints
- [ ] `docs/architecture/write-side-rules.md` создан

---

## Подсказка: полная реализация

### `apps/mercato-api/src/modules/products/products.write.http.test.ts`

```ts
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { withCatalogFixture } from '../../test/catalog-fixtures';
import { createTestApp } from '../../test/create-test-app';

const app = createTestApp();

describe('POST /api/v1/seller/products', () => {
  it('seller создает товар и получает public shape', async () => {
    await withCatalogFixture(async (fixture) => {
      const res = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `test-create-${Date.now()}`,
          name: 'Test Product',
          priceCents: 1500,
          currency: 'USD',
          stock: 10,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Test Product');
      expect(res.body.data.priceCents).toBe(1500);
      expect(res.body.requestId).toBeTruthy();
      // sellerId не должен утекать в public shape
      expect(res.body.data.sellerId).toBeUndefined();
    });
  });

  it('отклоняет лишние поля (strict whitelist)', async () => {
    await withCatalogFixture(async (fixture) => {
      const res = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `test-strict-${Date.now()}`,
          name: 'Test',
          priceCents: 100,
          currency: 'USD',
          stock: 5,
          sellerId: 'hacker-id',   // лишнее поле
        });

      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  it('401 без x-seller-id header', async () => {
    await withCatalogFixture(async (fixture) => {
      const res = await request(app)
        .post('/api/v1/seller/products')
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `test-noauth-${Date.now()}`,
          name: 'Test',
          priceCents: 100,
          currency: 'USD',
          stock: 5,
        });

      expect(res.status).toBe(401);
    });
  });
});

describe('PATCH /api/v1/seller/products/:id — ownership secrecy', () => {
  it('owner mismatch дает тот же 404, что и missing product', async () => {
    await withCatalogFixture(async (fixture) => {
      // Seller Alpha создает продукт
      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `ownership-test-${Date.now()}`,
          name: 'Alpha Product',
          priceCents: 1000,
          currency: 'USD',
          stock: 5,
        });
      expect(createRes.status).toBe(201);
      const productId = createRes.body.data.id as string;

      // Seller Beta пытается редактировать чужой продукт
      const foreignRes = await request(app)
        .patch(`/api/v1/seller/products/${productId}`)
        .set('x-seller-id', fixture.sellers.beta.id)
        .send({ name: 'Hacked Name' });

      // Несуществующий продукт
      const missingRes = await request(app)
        .patch('/api/v1/seller/products/00000000-0000-0000-0000-000000000000')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({ name: 'Name' });

      // Оба должны быть одинаковы — 404, тот же error code
      expect(foreignRes.status).toBe(404);
      expect(missingRes.status).toBe(404);
      expect(foreignRes.body.error.code).toBe(missingRes.body.error.code);
    });
  });

  it('partial update меняет только присланные поля', async () => {
    await withCatalogFixture(async (fixture) => {
      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `partial-test-${Date.now()}`,
          name: 'Original Name',
          priceCents: 500,
          currency: 'USD',
          stock: 3,
        });
      const productId = createRes.body.data.id as string;

      const patchRes = await request(app)
        .patch(`/api/v1/seller/products/${productId}`)
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({ name: 'Updated Name' });

      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.name).toBe('Updated Name');
      expect(patchRes.body.data.priceCents).toBe(500); // не изменилось
    });
  });

  it('пустой PATCH body отклоняется', async () => {
    await withCatalogFixture(async (fixture) => {
      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `empty-patch-${Date.now()}`,
          name: 'Test',
          priceCents: 100,
          currency: 'USD',
          stock: 1,
        });
      const productId = createRes.body.data.id as string;

      const patchRes = await request(app)
        .patch(`/api/v1/seller/products/${productId}`)
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({});

      expect(patchRes.status).toBe(422);
    });
  });
});

describe('PATCH /api/v1/seller/products/:id/stock', () => {
  it('успешно обновляет stock', async () => {
    await withCatalogFixture(async (fixture) => {
      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `stock-test-${Date.now()}`,
          name: 'Stock Test',
          priceCents: 200,
          currency: 'USD',
          stock: 5,
        });
      const productId = createRes.body.data.id as string;

      const stockRes = await request(app)
        .patch(`/api/v1/seller/products/${productId}/stock`)
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({ stock: 20 });

      expect(stockRes.status).toBe(200);
      expect(stockRes.body.data.stock).toBe(20);
      expect(stockRes.body.requestId).toBeTruthy();
    });
  });

  it('отрицательный stock дает 422', async () => {
    await withCatalogFixture(async (fixture) => {
      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `neg-stock-${Date.now()}`,
          name: 'Neg Stock Test',
          priceCents: 100,
          currency: 'USD',
          stock: 5,
        });
      const productId = createRes.body.data.id as string;

      const stockRes = await request(app)
        .patch(`/api/v1/seller/products/${productId}/stock`)
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({ stock: -1 });

      expect(stockRes.status).toBe(422);
      expect(stockRes.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  it('owner mismatch на stock update дает тот же 404, что missing', async () => {
    await withCatalogFixture(async (fixture) => {
      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `stock-ownership-${Date.now()}`,
          name: 'Test',
          priceCents: 100,
          currency: 'USD',
          stock: 5,
        });
      const productId = createRes.body.data.id as string;

      const foreignRes = await request(app)
        .patch(`/api/v1/seller/products/${productId}/stock`)
        .set('x-seller-id', fixture.sellers.beta.id)
        .send({ stock: 99 });

      const missingRes = await request(app)
        .patch('/api/v1/seller/products/00000000-0000-0000-0000-000000000000/stock')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({ stock: 99 });

      expect(foreignRes.status).toBe(404);
      expect(missingRes.status).toBe(404);
      expect(foreignRes.body.error.code).toBe(missingRes.body.error.code);
    });
  });
});

describe('DELETE /api/v1/seller/products/:id', () => {
  it('soft delete: товар исчезает из read endpoints', async () => {
    await withCatalogFixture(async (fixture) => {
      const slug = `delete-test-${Date.now()}`;

      const createRes = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug,
          name: 'To Be Deleted',
          priceCents: 300,
          currency: 'USD',
          stock: 1,
        });
      expect(createRes.status).toBe(201);
      const productId = createRes.body.data.id as string;

      // До удаления — виден
      const beforeDelete = await request(app).get(`/api/v1/products/${productId}`);
      expect(beforeDelete.status).toBe(200);

      // Удаляем
      const deleteRes = await request(app)
        .delete(`/api/v1/seller/products/${productId}`)
        .set('x-seller-id', fixture.sellers.alpha.id);
      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.data.deletedAt).toBeTruthy();

      // После удаления — 404
      const afterDelete = await request(app).get(`/api/v1/products/${productId}`);
      expect(afterDelete.status).toBe(404);
    });
  });
});
```
