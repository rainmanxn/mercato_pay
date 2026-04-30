# Day 4 · Task 4

## Цель

Довести остальные read endpoints дня до того же стандарта, что и products list:

- `GET /api/v1/products/:id`
- `GET /api/v1/categories`

После этой задачи все публичные catalog read endpoints должны:

- жить в feature modules;
- использовать service layer;
- возвращать согласованный success envelope;
- не утекать в raw Prisma model без причины.

## Почему это отдельная задача

Day 4 по curriculum — не только список товаров.

Если list endpoint станет production-grade, а detail/category останутся "как раньше", получишь три разных стандарта внутри одного дня:

- разная форма ответа;
- разная глубина projection;
- разный уровень validation;
- разный операционный след.

## Шаги для `GET /api/v1/products/:id`

### 1. Принимай валидированный `id`

Controller не должен читать `req.params.id` как неподтвержденную строку.

Используй:

```ts
const params = res.locals.validated.params as ProductByIdParams;
```

Это продолжает правило Task 1: HTTP boundary режет мусор раньше service.

### 2. Используй ту же public projection, что и в list endpoint

Файл:

```txt
apps/mercato-api/src/modules/products/products.service.ts
```

`getProductById()` не должен возвращать полный raw record, если list уже возвращает shaped object.

Лучше иметь одну shared projection constant и reuse ее и для `findMany`, и для `findUnique`.

Почему это важно:

- detail endpoint не начинает "случайно" отдавать больше полей, чем list;
- frontend contract становится предсказуемее;
- future private fields не утекут через detail route.

### 3. `404` должен быть controlled response

Логика остается такой:

```ts
if (!product) {
  throw new NotFoundError("Product not found");
}
```

Но с Day 4 важно, чтобы:

- error code был стабилен;
- response содержал `requestId`;
- в логах можно было связать 404 с конкретным входящим запросом.

## Шаги для `GET /api/v1/categories`

### 1. Создай явный public shape

Текущий `CategoryRecord = Category` можно держать только если endpoint реально возвращает все нужные и только нужные поля.

На практике лучше сразу зафиксировать categories select:

```ts
const categoryPublicSelect = {
  id: true,
  slug: true,
  name: true,
} satisfies Prisma.CategorySelect;
```

### 2. Сохрани deterministic ordering

`categories` лучше сортировать по:

```ts
orderBy: [{ name: "asc" }, { id: "asc" }]
```

Почему добавляем `id`:

- даже справочники должны иметь стабильный tie-breaker;
- одинаковые названия не должны создавать плавающий порядок.

### 3. Верни согласованный envelope

Пример:

```ts
res.json({
  apiVersion: "v1",
  data: await listCategories(),
  requestId: res.locals.requestId,
});
```

Для `categories` `nextCursor` не нужен, если список короткий и curriculum не требует pagination для этого endpoint.

## Что не надо делать

- не тащи raw `req` внутрь service;
- не дублируй projection inline в controller;
- не смешивай category data fetching с products router;
- не вводи offset pagination только потому, что categories endpoint маленький.

## Reliability note

Даже read-only endpoint должен быть explainable operationally:

- где смотреть логи;
- как воспроизвести 404;
- как доказать, что response shape не развалился после изменения schema;
- как быстро smoke-checkнуть endpoint после deploy.

Минимальный smoke checklist после изменений:

- `GET /api/v1/products/:id` на существующий продукт;
- `GET /api/v1/products/:id` на несуществующий продукт;
- `GET /api/v1/categories`.

## Как проверить

- detail endpoint возвращает тот же public product shape, что и list;
- category endpoint не возвращает лишние DB fields;
- оба endpoint отдают `requestId`;
- 404 на product detail остается controlled, а не unhandled 500.

## Короткий чеклист

- [ ] `GET /products/:id` использует validated params
- [ ] detail endpoint переиспользует общую product projection
- [ ] `GET /categories` возвращает explicit public shape
- [ ] ordering для categories deterministic
- [ ] все catalog read endpoints возвращают согласованный success envelope
