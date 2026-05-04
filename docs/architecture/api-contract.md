# API Contract

## Success Response Envelope

All successful business API responses must use the same envelope:

```json
{
  "apiVersion": "v1",
  "data": { ... },
  "error": null,
  "requestId": "uuid"
}
```

For list endpoints, pagination fields sit alongside `data` at the top level:

```json
{
  "apiVersion": "v1",
  "data": [...],
  "nextCursor": "...",
  "total": 42,
  "error": null,
  "requestId": "uuid"
}
```

Rules:
- `apiVersion` is always the string `"v1"` — hardcoded, not read from env.
- `error` is always `null` on success.
- `requestId` is always present and echoes the request-scoped UUID.
- Do not skip `apiVersion` or `requestId` in any handler, including simple list endpoints.

## Error Shape

All API errors (4xx and 5xx) return:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable message",
    "requestId": "uuid"
  }
}
```

Validation errors include an additional `details` field:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": { "fieldErrors": { ... }, "formErrors": [] },
    "requestId": "uuid"
  }
}
```

## Status Codes

- 400: malformed request syntax
- 401: no valid identity
- 403: identity exists but access denied
- 404: resource not found (also returned for unknown endpoints)
- 409: conflict
- 422: validation failed (business/input validation)
- 500: unexpected server error

## Unknown Routes

Requests to endpoints that do not exist return `404` with the standard error JSON shape — not Express's default HTML page.

This is enforced by `notFoundMiddleware` registered as a catch-all before `errorMiddleware` in `app.ts`.

## Request ID

Every response includes `x-request-id` header.
The same value must appear in all structured log lines for that request.

Client-supplied `x-request-id` is accepted **only if it is a valid UUID (v4 format)**.
If the header is absent, not a UUID, or an empty string, a new UUID is generated server-side.

This prevents arbitrary strings from polluting logs and traces.

## JSON Body Limit

`express.json()` is configured with `{ limit: '256kb' }`.

Requests with a body exceeding this limit are rejected with `413 Payload Too Large`.
This protects against body-based DoS without blocking legitimate API usage.

## API Version Prefix

Public business API routes are mounted under `/api/v1`.

The prefix is a code-level contract, not an environment variable.
Route files must define paths relative to their resource mount point.

Example:

- app-level mount: `/api/v1/products`
- products router paths: `/`, `/:id`

## Module Structure

Business API code is grouped by feature under `src/modules/<feature>/`.

Route files define paths relative to their app-level mount point.
Controllers keep request handler logic close to the feature.
Services, schemas, repositories, and tests are added inside the same feature folder when needed.

Cross-cutting middleware, config, runtime state, and operational health endpoints stay outside `modules/`.

## Validated Params Rule

Controllers must always read route parameters, query strings, and request bodies from `res.locals.validated` — the object populated by the `validate` middleware after Zod parsing.

Reading directly from `req.params`, `req.query`, or `req.body` bypasses validation and must not be done.

```ts
// correct
const { id } = res.locals.validated.params as ProductByIdParams;

// wrong — bypasses Zod schema
const { id } = req.params;
```

## Public Select Rule

Services must never return raw Prisma model objects to controllers.

Every entity fetch must use an explicit `select` object (`productPublicSelect`, etc.) combined with a mapper function that converts DB types to API types (e.g., `Date → string`).

This prevents internal FK columns (`sellerId`, `categoryId`) and internal fields from leaking into API responses.

## Error Logging Levels

`errorMiddleware` logs every `AppError`:
- `warn` for 4xx errors (client mistakes, expected failures).
- `error` for 5xx errors (unexpected failures).

Unhandled errors (not `AppError`) are logged at `error` level with an `err` key so Pino serializes the full stack trace.

## Temporary Debug Route Policy

During Day 2, `GET /api/v1/debug/errors/:type` may be used temporarily to verify the error contract.

After verification, the route must be removed from `app.ts` and from runtime code.
It is not part of the permanent public API.
