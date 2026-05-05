# Pagination Notes

## Context

Mercato Pay catalog is a mutable list: new products can appear while the user
is paging.

That detail changes the pagination choice. The problem is not only "how do we
split data into pages", but "how do we avoid duplicates and gaps when the list
changes between requests".

## Offset Pagination

Offset pagination is the classic `LIMIT ... OFFSET ...` approach.

Example:

```txt
GET /products?limit=5&offset=10
```

How it works:

- the client says how many rows to skip;
- the database skips those rows and returns the next batch.

Why it is simple:

- easy to explain;
- easy to prototype in SQL;
- often enough for admin tables and small stable datasets;
- page numbers are convenient for classic "page 1 / page 2 / page 3" UI.

Where it breaks:

- it assumes the list stays still while the user is paging;
- inserts near the top shift all later offsets;
- deletes also shift offsets and can create gaps;
- large offsets often get slower because the database still has to walk past
  skipped rows.

## Cursor Pagination

Cursor pagination asks for "items after this known boundary", not "skip N
rows".

Example:

```txt
GET /api/v1/products?limit=5&cursor=<opaque-value>
```

In this repo, the cursor is:

- opaque to the frontend;
- derived from the last visible item on the current page;
- validated before it reaches query-building code.

Why opaque cursor matters:

- frontend should not know internal database ordering details;
- backend can evolve cursor format later without breaking the public contract;
- tampered values are easier to reject at the decode/parse boundary;
- the UI only needs "give me the next page", not "reconstruct SQL semantics".

## Why `createdAt + id` Matters

Using only `createdAt` is not enough.

Two products can be created in the same millisecond. If ordering uses only one
field, the cursor boundary becomes ambiguous:

- which item with the same timestamp was the last visible one;
- which of the equal timestamps belongs to the next page.

That is why the repo uses deterministic compound ordering:

- primary sort field such as `createdAt`, `price`, or `name`;
- then `createdAt` where needed for tie-breaking;
- then `id` as the final unique tie-breaker.

This removes ambiguity and makes pagination stable.

## Day 4 Endpoint Contract

Current list endpoint:

```txt
GET /api/v1/products
```

Supported query params:

- `limit`
- `cursor`
- `category`
- `seller`
- `minPrice`
- `maxPrice`
- `sortBy`
- `order`
- `search`

Current supported sort keys:

- `createdAt`
- `price`
- `name`

Current supported order:

- `asc`
- `desc`

Response shape:

```json
{
  "apiVersion": "v1",
  "data": [],
  "nextCursor": "opaque-cursor-or-undefined",
  "total": 12,
  "error": null,
  "requestId": "uuid"
}
```

Notes:

- `nextCursor` exists only when there is another page;
- `total` is currently returned only for the first page, not for cursor follow-up
  requests;
- empty result is still a successful `200` response with `data: []`.

## Failure Scenario

This is the Day 4 Boss Fight for offset pagination.

Initial order in the catalog:

```txt
[A, B, C, D, E, F, G, H, I, J]
```

Step by step:

1. User loads page 1 with `LIMIT 5 OFFSET 0`.
2. Backend returns `[A, B, C, D, E]`.
3. Before the next request, a new product `X` is inserted at the top.
4. New real order becomes `[X, A, B, C, D, E, F, G, H, I, J]`.
5. User loads page 2 with `LIMIT 5 OFFSET 5`.
6. Backend now skips `[X, A, B, C, D]` and returns `[E, F, G, H, I]`.

What went wrong:

- `E` was already shown on page 1, so the user sees a duplicate;
- `J` has moved out of the two-page window, so one old item is effectively
  missed.

That is the exact reason cursor pagination won this repo's Day 4 trade-off.

## Why Cursor Won in This Repo

- correctness under inserts matters more than numbered pages for a mutable
  catalog;
- the API already supports infinite-scroll style consumption through
  `nextCursor`;
- cursor pagination keeps the frontend/backend contract simple:
  the client stores the opaque cursor and asks for the next slice;
- stable ordering is easier to reason about when debugging pagination bugs;
- the validation boundary can reject malformed cursors with a controlled `422`
  instead of letting them turn into a `500`.

## Explicit Select on Read Endpoints

Explicit select matters even on read endpoints.

Why:

- it prevents over-fetching fields the client does not need;
- it reduces accidental data leakage if the database schema grows later;
- it keeps the public API contract separate from the raw Prisma model;
- it makes response shape easier to reason about in tests and reviews.

Short version for interviews:

```txt
Read endpoint does not mean "return the entire row".
It means "return the public contract and nothing extra".
```

## Frontend -> Backend Translation

- infinite scroll needs a stable `nextCursor`, not guessed page math;
- frontend should treat cursor as an opaque token and just send it back;
- backend should not force UI code to know tie-breakers like `createdAt + id`;
- stable contract reduces client-side massaging and duplicate-handling hacks.

## Performance Note

Day 4 quality evidence also includes performance expectations.

Current smoke targets:

- catalog list `p95 <= 200ms` on cache miss path;
- catalog list `p95 <= 50ms` on cache hit path.

Why `p95` instead of average:

- averages can hide bad tail latency;
- `p95` shows whether the slowest normal requests are still acceptable.

N+1 concern:

- a catalog list should not degrade into one query for products plus one query
  per row for related entities;
- this repo now has a query-count guard to catch that kind of regression early.

## Interview Answers

### When would you still choose offset?

I would still choose offset when the dataset is relatively stable, page numbers
matter to the user, and the cost of occasional shifting is acceptable. Typical
examples are admin tables, reporting screens, or internal tooling.

### Why not expose raw DB ids as page numbers?

Because ids are not page boundaries. They say what a row is, not where the next
slice should start for a given sort order. Exposing ids as fake page numbers
leaks backend assumptions and breaks as soon as ordering changes.

### Why validate query params at the boundary?

Because invalid pagination input should fail early and predictably. Boundary
validation gives controlled `422` errors, protects the query builder, and keeps
bad cursor or filter values from turning into internal failures.

### Why not let the frontend build the cursor itself?

Because then the frontend must know backend ordering internals. That couples
UI code to storage details and makes future backend changes much harder.

### Why is cursor pagination a better fit for infinite scroll?

Because infinite scroll naturally asks for "what comes after the last visible
item". Cursor pagination matches that mental model directly and avoids page
number drift when the list changes.
