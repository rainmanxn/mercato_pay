# Day 4 · Task 6

## Цель

Добавить доказательства качества для catalog read slice:

- integration tests;
- query-count guard against N+1;
- smoke benchmark под SLO Day 4.

Это не "дополнительная красота". Это часть production upgrade из `CURRICULUM.md`.

## Что именно нужно доказать

Из curriculum для Day 4:

- invalid query params корректно режутся;
- unknown filters не проходят;
- empty result не считается ошибкой;
- ordering стабилен между страницами;
- tampered cursor не вызывает 500;
- есть p95 target для catalog reads;
- есть базовая защита от незаметного возврата N+1.

## Если test harness еще нет

В `PROJECT_STATE.md` сказано, что test harness пока не wired.

Значит в рамках этого task нужно сначала добавить минимальный setup.

Это допустимо и полезно, но пометь так:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

Минимальный набор:

- `vitest`
- `supertest`
- `@types/supertest`
- `apps/mercato-api/vitest.config.ts`
- `apps/mercato-api/src/test/` для helpers

## Suggested test matrix

### 1. Query validation

Файл, например:

```txt
apps/mercato-api/src/modules/products/products.http.test.ts
```

Минимальные cases:

- `limit=0` -> 422
- `limit=101` -> controlled error с `MAX_LIMIT_EXCEEDED`
- `foo=bar` -> 422
- `minPrice > maxPrice` -> 422
- `sortBy=rating` -> 422
- invalid/tampered `cursor` -> controlled error, не 500

### 2. Happy path catalog list

- первая страница возвращает `data` и `nextCursor`
- следующая страница не дублирует элементы предыдущей
- `search` реально фильтрует
- `category` filter работает
- `seller` filter работает
- empty result возвращает `200` и `data: []`

### 3. Stable ordering under inserts

Production case из curriculum:

1. получить page 1;
2. вставить новый продукт, который должен попасть наверх;
3. получить page 2 тем же cursor;
4. убедиться, что cursor version не дублирует элементы из page 1.

Это и есть главная демонстрация, почему offset branch надо удалить после Boss Fight.

### 4. Query-count guard

Задача не в точной micro-optimization.

Нужно хотя бы зафиксировать, что endpoint не превращается в:

- 1 query на список;
- плюс N queries на categories;
- плюс N queries на sellers.

Практичный путь:

- временно считать Prisma queries во время одного HTTP request;
- в тесте утверждать upper bound, например `<= 2` или `<= 3`.

Даже грубый guard лучше, чем полное отсутствие сигнала.

## Deleted products note

Curriculum audit перечисляет case "deleted products excluded".

Но soft delete появляется на Day 5.

Для Day 4 в lesson нужно явно написать:

- этот кейс переносится как carry-forward в Day 5;
- либо ты вводишь `deletedAt` раньше как local enhancement.

Не делай вид, что этот конфликт не существует.

## SLO и benchmark

Day 4 V2 требует:

- catalog list p95 <= 200ms с cold cache;
- <= 50ms с cache hit.

Минимально для этого дня добавь smoke benchmark script, например:

```txt
apps/mercato-api/scripts/benchmark-catalog-read.ts
```

или shell script под `docs/ops/`.

Если хочешь использовать `autocannon`, это нормальный выбор.

Что должен фиксировать benchmark:

- endpoint;
- dataset size;
- query shape;
- p95 latency;
- был ли cache hit/miss path.

## Operational value

После этого task у тебя появляется:

- тест, который ловит contract regressions;
- тест, который ловит pagination regressions;
- грубый индикатор N+1;
- baseline для будущих performance improvements.

Это уже выглядит как взрослый backend slice, а не как "endpoint просто работает у меня локально".

## Короткий чеклист

- [ ] есть integration tests на invalid query
- [ ] есть tests на happy path и empty result
- [ ] есть test на stable pagination after insert
- [ ] есть query-count guard против N+1
- [ ] p95 target зафиксирован
- [ ] есть smoke benchmark script или documented command
