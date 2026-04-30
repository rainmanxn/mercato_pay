# Day 4 · Task 2

## Цель

Зафиксировать typed contract для catalog listing и спроектировать стабильный cursor format до написания Prisma query.

После этой задачи должно стать ясно:

- какой shape возвращает `GET /api/v1/products`;
- что именно лежит внутри `cursor`;
- какие поля endpoint имеет право отдавать наружу;
- как избежать unstable pagination при одинаковых sort values.

## Почему нужен отдельный шаг

Самая частая ошибка на cursor pagination:

- сначала быстро написать `findMany`;
- потом впихнуть `cursor` как строку;
- потом обнаружить, что при одинаковом `createdAt` или `priceCents` порядок разваливается.

Для Day 4 сначала нужен контракт, потом query.

## Базовый response contract

Канонический минимум из `CURRICULUM.md`:

```json
{
  "data": [],
  "nextCursor": "opaque-string-or-null",
  "total": 12
}
```

Production Upgrade V2 добавляет:

```json
{
  "apiVersion": "v1",
  "data": [],
  "nextCursor": "opaque-string-or-null",
  "total": 12,
  "requestId": "req_..."
}
```

Если хочешь временно сохранить `error: null` для совместимости с Day 2 ответами, пометь это так:

```txt
Local compatibility shim - not part of the canonical Build Delta in CURRICULUM.md v3.
```

## Что нужно типизировать

Файл:

```txt
apps/mercato-api/src/modules/products/products.types.ts
```

Добавь:

- `ProductListQuery`
- `ProductSortBy`
- `SortOrder`
- `CatalogCursorPayload`
- `PublicProductRecord`
- `ProductsListResponse`

Пример направления:

```ts
export type ProductSortBy = "name" | "price" | "createdAt";
export type SortOrder = "asc" | "desc";

export type CatalogCursorPayload = {
  sortBy: ProductSortBy;
  order: SortOrder;
  primaryValue: string | number;
  createdAt: string;
  id: string;
};
```

## Локальное архитектурное решение для этого repo

`CURRICULUM.md` прямо требует compound cursor `createdAt + id`.

Но в Day 4 одновременно разрешен `sortBy=name|price|createdAt`.

Чтобы это не сломалось на `name` и `price`, в текущем repo лучше использовать такое правило:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

Правило:

- `createdAt + id` остается обязательным стабилизатором;
- если primary sort не `createdAt`, cursor хранит еще и значение primary sort field;
- итоговый cursor payload знает `sortBy`, `order`, primary value, `createdAt`, `id`.

Иначе `sortBy=price` невозможно безопасно продолжить на второй странице.

## Создай helper для cursor encode/decode

Файл:

```txt
apps/mercato-api/src/modules/products/products.cursor.ts
```

Минимальная идея:

```ts
export function encodeCatalogCursor(payload: CatalogCursorPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function decodeCatalogCursor(value: string): CatalogCursorPayload {
  try {
    const raw = Buffer.from(value, "base64url").toString("utf8");
    return catalogCursorPayloadSchema.parse(JSON.parse(raw));
  } catch {
    throw new ValidationError("Cursor is invalid", {
      code: "INVALID_CURSOR",
    });
  }
}
```

Почему cursor должен быть opaque:

- UI не должен собирать его вручную;
- backend может менять внутренний format без смены query param name;
- tampered cursor можно централизованно detect и reject.

## Явно определи public projection

Не возвращай наружу весь Prisma `Product`.

Лучше сразу описать public shape, например:

```ts
export type PublicProductRecord = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    slug: string;
    name: string;
  };
  seller: {
    id: string;
    name: string;
  };
};
```

Почему не raw `ProductRecord`:

- explicit select защищает от over-fetch;
- будущие private columns не утекут случайно;
- interview answer становится сильнее: "public API contract is projection-based".

## Правило про `total`

`total?: number` опционален не случайно.

Для этого дня разумный компромисс:

- на первой странице без `cursor` вернуть `total`;
- на последующих страницах можно не считать `total`, чтобы не делать лишний expensive `count`.

Это удобно и для frontend, и для performance budget.

## Как проверить

- cursor невозможно "угадывать" по строке `createdAt`;
- shape cursor одинаково объясним для `createdAt`, `price` и `name`;
- response type не зависит от полного Prisma model;
- список возвращает `nextCursor: string | null`, а не page number.

## Короткий чеклист

- [ ] `CatalogCursorPayload` описан явно
- [ ] есть `products.cursor.ts`
- [ ] cursor opaque и валидируется на decode
- [ ] public response shape описан отдельно от Prisma model
- [ ] `total` трактуется как optional optimization, а не обязательный count на каждой странице
