# Day 5 · Task 7

## Цель

Добавить доказательства корректности и документацию write-side: интеграционные тесты на seller mutations, проверку ownership secrecy и `docs/architecture/write-side-rules.md`.

После этой задачи Day 5 должен быть закрыт не только кодом, но и артефактами, которые можно показать:

- в PR;
- на интервью;
- при code review;
- при расследовании regression.

## Самая важная идея этой задачи

На Day 5 мы уже не можем говорить: «ну вроде endpoint работает». Write-side требует доказательств.

Особенно важно доказать вот что:

- чужой seller не узнает, что ресурс существует;
- soft delete реально скрывает товар из read endpoints;
- stock endpoint не пропускает отрицательные значения;
- write contract не разваливается при обычных happy-path сценариях.

## Не изобретай тестовый мир заново

В репозитории уже есть рабочая test infrastructure:

- `createTestApp()`
- `withCatalogFixture(...)`
- `catalog-fixtures.ts`, который создает двух seller-ов: `alpha` и `beta`

Это очень важно. Не нужно писать новый хрупкий setup руками, если в проекте уже есть готовый способ поднимать тестовые данные.

## Где создать тестовый файл

Практичное место:

```txt
apps/mercato-api/src/modules/products/products.write.http.test.ts
```

## Базовый скелет тестового файла

Используй именно текущие helper-ы проекта:

```ts
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { withCatalogFixture } from '../../test/catalog-fixtures';
import { createTestApp } from '../../test/create-test-app';

const app = createTestApp();
```

Почему это правильная отправная точка:

- `createTestApp()` поднимает реальный Express app этого проекта;
- `withCatalogFixture(...)` создаёт двух seller-ов и категории под конкретный тест;
- тебе не нужно руками придумывать структуру `User` / `Seller` / `Category`.

## Минимальная матрица тестов

День считается закрытым, если у тебя есть как минимум такие сценарии:

- create product happy path;
- create отклоняет лишние поля;
- general PATCH happy path;
- PATCH пустым body дает `422`;
- stock PATCH happy path;
- stock PATCH с отрицательным значением дает `422`;
- owner mismatch дает `404`;
- missing product тоже дает `404`;
- soft delete делает товар невидимым для `GET /api/v1/products/:id`.

## Шаг 1. Напиши happy-path тест на create

Ориентир:

```ts
describe('POST /api/v1/seller/products', () => {
  it('seller creates product and gets public shape back', async () => {
    await withCatalogFixture(async (fixture) => {
      const response = await request(app)
        .post('/api/v1/seller/products')
        .set('x-seller-id', fixture.sellers.alpha.id)
        .send({
          categoryId: fixture.categories.drinks.id,
          slug: `day5-create-${Date.now()}`,
          name: 'Test Product',
          priceCents: 1500,
          currency: 'USD',
          stock: 10,
        });

      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe('Test Product');
      expect(response.body.data.sellerId).toBeUndefined();
      expect(response.body.requestId).toBeTruthy();
    });
  });
});
```

Что здесь проверяется:

- endpoint вообще работает;
- response имеет public shape;
- внутренний `sellerId` не утекает в API;
- `requestId` возвращается клиенту.

## Шаг 2. Проверь strict whitelist

Тест должен доказать, что лишнее поле режется validation boundary, а не silently игнорируется.

Пример сценария:

```ts
.send({
  categoryId: fixture.categories.drinks.id,
  slug: `day5-strict-${Date.now()}`,
  name: 'Strict Test',
  priceCents: 100,
  currency: 'USD',
  stock: 5,
  sellerId: 'malicious-value',
})
```

Ожидание:

- статус `422`
- `error.code === 'VALIDATION_ERROR'`

## Шаг 3. Докажи ownership secrecy

Это главный security-тест дня.

Нужен сценарий:

1. seller `alpha` создает товар;
2. seller `beta` пытается его поменять;
3. другой запрос идет на несуществующий UUID;
4. оба ответа совпадают по смыслу.

Ориентир:

```ts
expect(foreignResponse.status).toBe(404);
expect(missingResponse.status).toBe(404);
expect(foreignResponse.body.error.code).toBe(missingResponse.body.error.code);
```

Почему это важно:

- тест фиксирует security contract;
- если кто-то позже «улучшит» код и вернет `403`, тест это поймает.

## Шаг 4. Проверь PATCH semantics

Отдельные тесты нужны на:

- обычный partial update;
- пустой body -> `422`;
- неприсланные поля не меняются.

Пример мысли:

- до PATCH `priceCents = 500`
- PATCH body меняет только `name`
- после PATCH `name` изменился, `priceCents` остался `500`

## Шаг 5. Проверь stock endpoint

Тут нужны как минимум два сценария:

- happy path: stock меняется;
- validation path: отрицательный stock получает `422`.

Это именно тот endpoint, который закрывает Boss Fight Day 5.

## Шаг 6. Проверь soft delete целиком

Хороший end-to-end сценарий:

1. seller создает товар;
2. `GET /api/v1/products/:id` видит его;
3. seller удаляет товар через `DELETE /api/v1/seller/products/:id`;
4. detail endpoint после этого возвращает `404`.

Если хочешь сделать тест еще сильнее, можно дополнительно проверить, что товар пропал и из list endpoint.

## Шаг 7. Создай `docs/architecture/write-side-rules.md`

Новый файл:

```txt
docs/architecture/write-side-rules.md
```

Минимальная структура документа:

````md
# Write-Side Rules

## Context

## Why Ownership Checks Live in the Service Layer

## Why 404 Is Safer Than 403 for Ownership Violations

## DTO Whitelist Rule

## PATCH Semantics

## Soft Delete Rule

## Stock Update Rule

## Audit Log Rule

## Operational Smoke Checklist

## Interview Answers
````

Важно: это не шаблон с пустыми заголовками. Каждая секция должна быть реально заполнена.

## Что обязательно объяснить в документе

### Почему ownership check живет в service layer

Объяснение должно быть простым:

- middleware знает, **кто** пришел;
- service знает, **над каким ресурсом** идет операция;
- ownership требует сразу обе стороны.

### Почему `404` безопаснее `403`

Обязательно напиши человеческим языком:

- `403` подтверждает существование ресурса;
- `404` скрывает эту информацию;
- это снижает риск enumeration атак.

### Почему Zod schema недостаточно без builder-а

Здесь нужно честно объяснить:

- validation проверяет форму входа;
- builder решает, как именно этот вход превратить в Prisma `data`;
- это разные обязанности.

### Как работает soft delete

Минимум, который должен быть явно сказан:

- строка остается в БД;
- `deletedAt` помечает удаление;
- read-side скрывает такие строки;
- это полезно для audit и расследований.

## Operational smoke checklist

В документе полезно оставить короткий реальный протокол:

1. создать seller product;
2. обновить `name`;
3. обновить `stock`;
4. удалить товар;
5. проверить, что detail endpoint вернул `404`;
6. найти mutation в логах по `requestId`.

## Почему этот документ полезен на интервью

Потому что он превращает «я что-то накодил» в «я могу объяснить, какие правила у write-side и почему они такие».

Для senior/fullstack собеседования это большая разница.

## Как проверить

Day 5 можно считать качественно закрытым, если:

- тесты реально покрывают owner mismatch vs missing product;
- тесты покрывают create / patch / stock / delete;
- `write-side-rules.md` создан и заполнен;
- ты можешь устно объяснить Boss Fight без подсматривания в код.

## Короткий чеклист

- [ ] создан `products.write.http.test.ts`
- [ ] используются `createTestApp()` и `withCatalogFixture(...)`
- [ ] есть тесты на create / patch / stock / delete
- [ ] есть отдельный тест на ownership secrecy
- [ ] есть тест на negative stock -> `422`
- [ ] создан `docs/architecture/write-side-rules.md`
