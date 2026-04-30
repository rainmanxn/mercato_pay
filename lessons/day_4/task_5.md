# Day 4 · Task 5

## Цель

Добавить HTTP caching behavior из production upgrade:

- `Cache-Control` для catalog reads;
- `ETag` для product detail;
- conditional GET через `If-None-Match`;
- базовую операционную дисциплину вокруг cache headers.

## Почему это уже Day 4, а не "потом"

Catalog read endpoints обычно самые горячие в системе.

Если не зафиксировать cache semantics сейчас:

- UI будет каждый раз тянуть одни и те же данные;
- CDN/browser не смогут экономить RTT;
- later retrofitting ETag станет ломающим контрактом;
- производительность будет оцениваться только по DB, а не по HTTP behavior целиком.

## Canonical targets из curriculum

Согласно Production Upgrade V2:

- list endpoints: `Cache-Control: public, max-age=60, stale-while-revalidate=300`
- per-product `ETag` на базе `updatedAt + id`
- list endpoints поддерживают `If-None-Match` и умеют отвечать `304`

## Task split

### 1. Создай маленький helper для cache headers

Файл, например:

```txt
apps/mercato-api/src/modules/products/products.http.ts
```

Или shared helper, если хочешь переиспользовать позже.

Что должно появиться:

- `setCatalogCacheHeaders(res)`
- `buildProductEtag(product)`
- `buildProductsListEtag(input)`
- `isEtagMatch(requestHeader, currentEtag)`

### 2. Product detail ETag

Самый прямой вариант для `GET /api/v1/products/:id`:

```ts
function buildProductEtag(product: {
  id: string;
  updatedAt: string | Date;
}): string {
  return `W/"product-${product.id}-${new Date(product.updatedAt).toISOString()}"`;
}
```

Порядок работы:

1. service получает product;
2. controller строит `ETag`;
3. если `If-None-Match` совпал, возвращает `304`;
4. иначе отдает body.

### 3. List endpoint ETag

Список сложнее, потому что у него есть filters, sorting и pagination.

Практичный вариант для Day 4:

- fingerprint query;
- возьми `updatedAt` последнего/newest элемента страницы;
- добавь `nextCursor`;
- собери weak ETag.

Направление:

```ts
W/"products:<query-hash>:<page-boundary>:<nextCursor-or-null>"
```

Это не идеальный universal cache key, но уже полезный и объяснимый.

## Local Architecture Enhancement

`CURRICULUM.md` требует list ETag, но не диктует exact implementation.

Для этого repo разумно зафиксировать:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

Правило:

- list ETag считается на controller уровне после service result;
- source данных для ETag должен быть детерминирован и не зависеть от случайного JSON stringify порядка;
- weak ETag допустим, потому что здесь важно "content changed or not", а не byte-perfect binary equality.

## Где ставить `Cache-Control`

Для `products list`, `product detail`, `categories`:

```ts
res.setHeader(
  "Cache-Control",
  "public, max-age=60, stale-while-revalidate=300",
);
```

Если later появятся private buyer/seller views, этот header нельзя будет бездумно копировать туда.

## Observability note

В логах полезно иметь признак:

- `cacheStatus: "miss" | "revalidated" | "not-modified"`

Это не обязательный Build Delta, но сильно помогает при debugging:

- почему браузер не запрашивает полный payload;
- почему p95 улучшился;
- какой процент запросов ушел в 304.

## Smoke checks

Проверь руками:

1. первый `GET /api/v1/products/:id` возвращает `200` и `ETag`;
2. второй запрос с `If-None-Match` возвращает `304`;
3. `GET /api/v1/products` и `GET /api/v1/categories` содержат `Cache-Control`;
4. `GET /api/v1/products` с тем же query и тем же `If-None-Match` умеет вернуть `304`, если страница не изменилась.

## Короткий чеклист

- [ ] catalog reads получают `Cache-Control`
- [ ] product detail отдает `ETag`
- [ ] detail endpoint умеет вернуть `304`
- [ ] list endpoint поддерживает `If-None-Match`
- [ ] cache behavior можно объяснить на интервью и проверить руками через `curl -i`
