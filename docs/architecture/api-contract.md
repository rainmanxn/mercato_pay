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