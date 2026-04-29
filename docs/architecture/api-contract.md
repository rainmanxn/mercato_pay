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