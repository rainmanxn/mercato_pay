# Domain Model v1

## Context

Mercato Pay starts with marketplace catalog data: users, sellers, categories, and products.
The first schema supports read-side catalog endpoints (`/api/v1/products`, `/api/v1/categories`) while enforcing payment-platform-grade data rules from day one.

## Entities

### User

Why it exists:
`User` is the identity root. It represents a person/account independently of whether they sell products.

Fields:
- `id`: stable internal identifier (UUID).
- `email`: unique login/contact identity.
- `name`: display name.
- `createdAt`, `updatedAt`: operational audit timestamps.
- `seller?`: optional relation to `Seller`.

Decisions:
- `User` is separated from `Seller` so the same identity model can later support buyer-only and seller accounts.
- `email` is unique to prevent duplicate identities and keep auth/account recovery deterministic.
- `seller` relation is optional because not every user is a seller in v1.

### Seller

Why it exists:
`Seller` models a merchant profile and ownership boundary for catalog items.

Fields:
- `id`: stable seller identifier.
- `userId`: FK to `User`.
- `name`: shop/business display name.
- `createdAt`, `updatedAt`: operational audit timestamps.

Decisions:
- `Seller` links to `User` via `userId` to keep identity and merchant concerns decoupled.
- `userId` is unique to enforce one seller profile per user in v1.
- Seller owns products to make responsibility and future payment settlement boundaries explicit.

### Category

Why it exists:
`Category` groups products for browsing and filtering.

Fields:
- `id`: stable identifier.
- `slug`: URL-safe stable key.
- `name`: human-readable label.
- `createdAt`, `updatedAt`: operational audit timestamps.

Decisions:
- `slug` exists to provide stable routing/filter keys independent of display names.
- `slug` is unique to avoid ambiguous category addressing.
- Category deletion is restricted once products exist, preventing orphaned catalog records.

### Product

Why it exists:
`Product` is the core sellable catalog unit.

Fields:
- `id`: stable identifier.
- `sellerId`: required FK to `Seller`.
- `categoryId`: required FK to `Category`.
- `slug`: unique URL-safe product key.
- `name`: product title.
- `description?`: optional long text.
- `priceCents`: integer money value in minor units.
- `stock`: integer on-hand quantity.
- `createdAt`, `updatedAt`: operational audit timestamps.

Decisions:
- `sellerId` is required because every sellable item must have a clear owner.
- `categoryId` is required to keep catalog navigation/filtering consistent.
- `slug` is unique so product URLs and lookups are deterministic.
- `priceCents Int` avoids floating-point rounding drift in money operations.
- `description` is optional to allow minimal catalog entries.
- `stock Int` keeps inventory arithmetic explicit and safe.

## Relationships

```mermaid
erDiagram
  User ||--o| Seller : owns
  Seller ||--o{ Product : lists
  Category ||--o{ Product : groups
```

## Money Rule

All money values are stored as integer minor units.

`priceCents Int` is used instead of `price Float` to keep pricing, totals, and later payment math exact.

## Delete Rules

- `Seller.user` uses `onDelete: Cascade`: deleting a user deletes the linked seller profile.
- `Product.seller` uses `onDelete: Restrict`: a seller cannot be deleted while products exist.
- `Product.category` uses `onDelete: Restrict`: a category cannot be deleted while products reference it.

This combination keeps ownership cleanup possible at identity boundary, while protecting catalog integrity.

## Index Strategy

### Product table indexes

| Index | Columns | Purpose |
|---|---|---|
| (auto) | `id` | Primary key |
| (auto) | `slug` | Unique slug lookup |
| explicit | `sellerId` | Filter products by seller |
| explicit | `categoryId` | Filter products by category |
| explicit | `createdAt, id` | Cursor pagination with `sortBy=createdAt` |
| explicit | `priceCents, createdAt, id` | Cursor pagination with `sortBy=price` |
| explicit | `name, createdAt, id` | Cursor pagination with `sortBy=name` |

The three composite indexes match the three sort keys supported by the catalog API.
Each cursor payload encodes `(primaryValue, createdAt, id)` to uniquely position a row — the index must cover all three columns in that order.

Rule: when a new sort key is added to the catalog API, a matching composite index `(sortColumn, createdAt, id)` must be added to the schema and a migration must be created before the sort key is exposed.

## Consequences

What this schema makes easy:
- Stable read endpoints for catalog lists/details.
- Deterministic lookups via unique keys (`email`, `slug`, IDs).
- Safe money handling for future checkout/payment work.
- Clear ownership and referential integrity constraints.

What this schema intentionally does not solve yet:
- Multi-currency pricing.
- Product images/media management.
- Seller verification/KYC lifecycle.
- Product variants (size/color/etc.).
- Audit log/event history.
- Full-text search relevance.
- Soft delete and restore flows.

## Production Migration Note: Product.currency

For a large production table, adding a required column should be done in phases:

1. Add the column as nullable or with a safe default.
2. Backfill existing rows in batches.
3. Verify every row has a currency.
4. Add the NOT NULL constraint.
5. Update application code to require or emit the field consistently.

This avoids long locks and avoids breaking existing rows during deploy.