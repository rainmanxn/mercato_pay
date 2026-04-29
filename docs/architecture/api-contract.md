# API Contract

## Error Shape

All API errors return:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable message",
    "requestId": "uuid"
  }
}
```

## Status Codes

- 401: no valid identity
- 403: identity exists but access denied
- 404: resource not found
- 409: conflict
- 422: validation failed
- 500: unexpected server error

## Request ID

Every response includes `x-request-id`.
The same value must appear in logs.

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

## Temporary Debug Route Policy

During Day 2, `GET /api/v1/debug/errors/:type` may be used temporarily to verify the error contract.

After verification, the route must be removed from `app.ts` and from runtime code.
It is not part of the permanent public API.
