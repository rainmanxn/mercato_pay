# Day 4 · Task 7

## Цель

Закрыть документационную и interview-часть Day 4:

- `docs/interview-notes/pagination.md`
- описание Boss Fight с offset vs cursor
- объяснение trade-offs простыми словами

## Файл

```txt
docs/interview-notes/pagination.md
```

Это канонический deliverable прямо из Build Delta.

## Что должно быть внутри

Минимальная структура:

````md
# Pagination Notes

## Context

Mercato Pay catalog is a mutable list: new products can appear while the user is paging.

## Offset Pagination

- how it works
- why it is simple
- where it breaks

## Cursor Pagination

- opaque cursor
- deterministic ordering
- why `createdAt + id` matters

## Day 4 Endpoint Contract

- supported query params
- response shape
- `nextCursor`

## Failure Scenario

Step-by-step duplicate example with offset pagination.

## Why Cursor Won in This Repo

- correctness under inserts
- better fit for infinite scroll
- easier backend/frontend contract

## Performance Note

- p95 target
- N+1 concern

## Interview Answers

- When would you still choose offset?
- Why not expose raw DB ids as page numbers?
- Why validate query params at the boundary?
````

## Что обязательно объяснить

### 1. Duplicate scenario на offset

Нужно расписать буквально по шагам:

1. user loaded page 1 with `LIMIT 5 OFFSET 0`;
2. между запросами в начало списка вставили новый product;
3. user loaded page 2 with `LIMIT 5 OFFSET 5`;
4. один элемент с прошлой страницы повторился, а один старый пропал.

Это и есть Day 4 Boss Fight.

### 2. Почему cursor opaque

Не просто "так принято", а потому что:

- frontend не должен знать внутренний порядок БД;
- format можно эволюционировать;
- tampered value проще reject через decode/parse boundary.

### 3. Почему `createdAt + id`, а не только `createdAt`

Потому что одинаковые timestamps реальны.

Если два товара созданы в одну и ту же миллисекунду:

- single-field cursor становится неоднозначным;
- compound ordering снимает ambiguity.

### 4. Почему explicit select важен даже на read endpoint

Это помогает объяснить:

- over-fetching;
- data leakage risk;
- отделение public contract от DB schema.

## Что полезно добавить от себя

Можно включить короткий блок:

```txt
Frontend -> Backend Translation
```

Например:

- infinite scroll на frontend зависит от стабильного `nextCursor`;
- backend не должен заставлять UI угадывать pagination strategy;
- response contract должен минимизировать client-side massaging.

## Финальная deliverable-логика

После Day 4 у тебя должно быть не только "код работает", но и артефакт, который можно показать:

- на интервью;
- в PR description;
- в architecture notes;
- при защите решений перед tech lead.

Именно для этого нужен `pagination.md`.

## Короткий чеклист

- [ ] `docs/interview-notes/pagination.md` создан
- [ ] offset duplicate scenario расписан пошагово
- [ ] объяснен выбор cursor pagination
- [ ] описан response contract Day 4
- [ ] добавлены interview-ready ответы по trade-offs
