# Day 4 · Task 3

## Цель

Реализовать саму read-side логику `GET /api/v1/products`: filters, sorting, cursor pagination, explicit select, `nextCursor`.

После этой задачи endpoint должен:

- читать typed query из validation layer;
- фильтровать по `category`, `seller`, `minPrice`, `maxPrice`, `search`;
- сортировать по `name`, `price`, `createdAt`;
- возвращать стабильный `nextCursor`;
- не перетаскивать лишние поля из базы.

## Файл

```txt
apps/mercato-api/src/modules/products/products.service.ts
```

## Почему service здесь главный

На Day 4 controller должен быть тонким.

Вся сложность живет в service:

- mapping validated query -> Prisma where/orderBy;
- decode/encode cursor;
- select projection;
- бизнес-решение, когда возвращать `total`.

## Шаги

### 1. Прими typed query вместо пустого `listProducts()`

Вместо:

```ts
export async function listProducts(): Promise<ProductRecord[]> {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
}
```

Нужно прийти к чему-то вроде:

```ts
export async function listProducts(
  query: ProductListQuery,
): Promise<ProductsListResponse> {
  // ...
}
```

Это принципиально важно: service должен принимать уже валидированный объект, а не сырой Express request.

### 2. Собери Prisma `where`

Минимальная логика:

```ts
const where: Prisma.ProductWhereInput = {
  ...(query.category
    ? {
        category: {
          slug: query.category,
        },
      }
    : {}),
  ...(query.seller ? { sellerId: query.seller } : {}),
  ...(query.minPrice !== undefined || query.maxPrice !== undefined
    ? {
        priceCents: {
          ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
          ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
        },
      }
    : {}),
  ...(query.search
    ? {
        OR: [
          { name: { contains: query.search, mode: "insensitive" } },
          { description: { contains: query.search, mode: "insensitive" } },
        ],
      }
    : {}),
};
```

Почему `category` лучше фильтровать по `slug`, а не по `name`:

- slug стабильнее;
- frontend later сможет использовать URL-safe filter values;
- change display name не ломает API calls.

### 3. Собери deterministic ordering

Нельзя оставлять один `orderBy`.

Даже если пользователь сортирует по `price`, нужны tie-breakers.

Пример мысли:

```ts
const orderBy = [
  mapPrimaryOrder(query.sortBy, query.order),
  { createdAt: query.order },
  { id: query.order },
];
```

Где:

- `sortBy=createdAt` все равно завершается `id`;
- `sortBy=price` стабилизируется через `createdAt + id`;
- `sortBy=name` тоже не имеет права зависеть от случайного порядка строк в БД.

## Важное замечание про canonical cursor

В `CURRICULUM.md` минимум для аудита описан как `createdAt + id`.

В этом repo для всех разрешенных сортировок лучше использовать его как обязательную часть ordering chain, а не как единственный sort key.

### 4. Добавь explicit select projection

Не делай `findMany()` без `select`.

Пример направления:

```ts
const productPublicSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  priceCents: true,
  currency: true,
  stock: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      slug: true,
      name: true,
    },
  },
  seller: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.ProductSelect;
```

Почему это production-relevant:

- over-fetching теперь видно сразу;
- можно обсуждать публичный contract отдельно от DB schema;
- N+1 risk проще контролировать, если сразу видно, что endpoint делает один query с relation select.

### 5. Реализуй page fetch по принципу `limit + 1`

Алгоритм:

1. запрашиваешь `take = limit + 1`;
2. если строк больше `limit`, значит есть следующая страница;
3. лишнюю строку убираешь;
4. `nextCursor` строишь по последней реально возвращенной строке.

Это стандартный способ понять, есть ли next page, без отдельного existence-query.

### 6. Возвращай `total` осознанно

Практичное правило для этого дня:

- если `query.cursor` отсутствует, можно сделать `prisma.product.count({ where })`;
- если `query.cursor` есть, `total` можно опустить.

Так выполняется `total?: number`, но не раздувается стоимость каждой страницы.

### 7. Обнови controller

Файл:

```txt
apps/mercato-api/src/modules/products/products.controller.ts
```

Смысл:

```ts
export const handleListProducts: RequestHandler = async (
  _req,
  res,
): Promise<void> => {
  const query = res.locals.validated.query as ProductListQuery;
  const result = await listProducts(query);

  res.json({
    apiVersion: "v1",
    data: result.data,
    nextCursor: result.nextCursor,
    ...(result.total !== undefined ? { total: result.total } : {}),
    requestId: res.locals.requestId,
  });
};
```

Если временно держишь `error: null`, не забудь явно пометить это как local compatibility shim.

## Отдельный production note про soft delete

В production audit Day 4 фигурирует проверка "deleted products excluded".

Но в текущей последовательности repo `deletedAt` появляется только на Day 5.

Корректный способ обработать это в lesson:

- не придумывать `deletedAt` раньше curriculum дня без причины;
- в тестовом плане Day 4 явно отметить case как carry-forward to Day 5;
- если хочешь закрыть это раньше, пометить как:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

## Как проверить

- `GET /api/v1/products?limit=5` возвращает не больше 5 элементов;
- `nextCursor` появляется, если есть следующая страница;
- `sortBy=price&order=asc` не ломает переход на вторую страницу;
- пустой результат возвращает `data: []`, а не 404;
- endpoint делает один основной query на список, а не N+1 на category/seller.

## Короткий чеклист

- [ ] service принимает `ProductListQuery`
- [ ] filters собраны через Prisma `where`
- [ ] ordering deterministic
- [ ] используется explicit `select`
- [ ] pagination реализована через `limit + 1`
- [ ] `nextCursor` строится по последней возвращенной строке
