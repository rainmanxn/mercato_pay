# Day 5 · Task 4

## Цель

Реализовать базовый seller write service: создание товара и универсальную ownership-проверку, которая не раскрывает существование чужих ресурсов.

После этой задачи в service layer должно появиться:

- `checkOwnership(productId, sellerId)` helper;
- `createSellerProduct(...)`;
- базовая логика поиска и проверки product ownership;
- единый подход “чужой товар выглядит так же, как несуществующий”.

## Почему ownership check — это core Day 5

На read-side Day 4 система была mostly безопасна за счет того, что endpoint публичный.

На write-side это уже не работает.

Если seller может узнать, что чужой продукт существует, по разнице между `403` и `404`, он получает лишний сигнал:

- product id валиден;
- ресурс реально существует;
- можно строить enumeration атаки;
- можно брутфорсить чужие ids и собирать информацию о чужих товарах.

Поэтому curriculum требует жесткое правило:

- product not found -> `404`
- product exists but belongs to another seller -> тоже `404`

## Что уже есть в репозитории

Прежде чем писать новый код, важно знать, что уже существует и что нужно создать:

**Уже существует (использовать без изменений):**
- `productPublicSelect` → `apps/mercato-api/src/modules/products/products.select.ts`
- `mapProductToPublicRecord()` → `apps/mercato-api/src/modules/products/products.mapper.ts`
- `PublicProductRecord` тип → `apps/mercato-api/src/modules/products/products.types.ts`
- `NotFoundError` → `apps/mercato-api/src/common/errors.ts`

**Нужно создать:**
- `OwnedProductRecord` тип (добавить в `products.types.ts`)
- `CreateSellerProductInput` тип (добавить в `products.types.ts`)
- `buildCreateProductData()` helper (создать в `products.write.ts` или в service)

**Определения новых типов** (добавь в `products.types.ts`):

```ts
// Минимальная запись продукта для ownership check
export type OwnedProductRecord = {
  id: string;
  sellerId: string;
  deletedAt: Date | null;
  updatedAt: Date;
};

// То, что seller присылает при создании товара (после Zod parse)
export type CreateSellerProductInput = {
  categoryId: string;
  slug: string;
  name: string;
  description?: string | null;
  priceCents: number;
  currency: string;
  stock: number;
};
```

---

## Что именно нужно сделать

### 1. Опиши `checkOwnership(productId, sellerId)`

Место:

```txt
apps/mercato-api/src/modules/products/products.service.ts
```

Направление:

```ts
private async checkOwnership(
  productId: string,
  sellerId: string,
): Promise<OwnedProductRecord> {
  const product = await this.db.product.findFirst({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
    },
    select: {
      id: true,
      sellerId: true,
      deletedAt: true,
      updatedAt: true,
    },
  });

  if (!product) {
    throw new NotFoundError('Product not found');
  }

  return product;
}
```

Почему `findFirst`, а не `findUnique` + отдельная проверка:

- одним запросом сразу фильтруешь и по `id`, и по `sellerId`, и по `deletedAt`;
- не нужно отдельное ветвление “нашли, но owner mismatch”;
- контракт `404` получается естественным.

### 2. Реализуй `createSellerProduct`

Create method должен принимать уже валидированный DTO, а не HTTP request.

Направление:

```ts
async createSellerProduct(
  sellerId: string,
  input: CreateSellerProductInput,
): Promise<PublicProductRecord> {
  const data = buildCreateProductData(input, sellerId);

  const product = await this.db.product.create({
    data,
    select: productPublicSelect,
  });

  return mapProductToPublicRecord(product);
}
```

Здесь важно три вещи:

1. `sellerId` приходит не из body, а из auth context.
2. В Prisma `data` попадает только whitelist builder output.
3. Response сразу использует public projection, а не сырую модель.

### 3. Сделай явный builder для Prisma `data`

Не собирай create/update payload inline прямо внутри метода.

Лучше вынести маленькие helpers, например:

```txt
apps/mercato-api/src/modules/products/products.write.ts
```

или оставить рядом в service, если кода мало.

Идея:

```ts
function buildCreateProductData(
  input: CreateSellerProductInput,
  sellerId: string,
): Prisma.ProductCreateInput {
  return {
    seller: { connect: { id: sellerId } },
    category: { connect: { id: input.categoryId } },
    slug: input.slug,
    name: input.name,
    description: input.description ?? null,
    priceCents: input.priceCents,
    currency: input.currency.toUpperCase(),
    stock: input.stock,
  };
}
```

Почему builder лучше:

- в одном месте видно, какие публичные поля маппятся в persistence layer;
- нельзя случайно протащить transport garbage;
- проще покрывать тестами отдельно от HTTP.

### 4. Сразу продумай audit event shape

Production Upgrade требует audit log для seller mutations.

Даже если полная реализация будет в следующем task, уже сейчас полезно зафиксировать event payload:

```ts
type ProductAuditEvent = {
  action: 'product.created' | 'product.updated' | 'product.stock_updated' | 'product.deleted';
  sellerId: string;
  productId: string;
  requestId: string;
};
```

Это поможет не расползтись по формату позже.

## Что не надо делать

- не читать `sellerId` из request body;
- не возвращать `403` при owner mismatch;
- не делать `product.create({ data: validatedBody as Prisma.ProductCreateInput })`;
- не отдавать наружу raw result с `sellerId` / `categoryId`, если Day 4 уже перешел на public projection.

## Как проверить

- seller может создать продукт только “от своего имени”, которое пришло из auth context;
- ownership helper на чужой или отсутствующий `id` всегда дает одинаковый `404`;
- create endpoint не принимает hidden/internal fields;
- response после create имеет тот же public shape, что и read endpoints.

## Короткий чеклист

- [ ] есть `checkOwnership(productId, sellerId)`
- [ ] owner mismatch не отличается по ответу от missing product
- [ ] create logic использует явный Prisma data builder
- [ ] `sellerId` больше не контролируется клиентом
- [ ] create response отдает public product shape

---

## Подсказка: полная реализация

### 1. Новые типы в `products.types.ts`

Добавь в конец файла:

```ts
export type OwnedProductRecord = {
  id: string;
  sellerId: string;
  deletedAt: Date | null;
  updatedAt: Date;
};

export type CreateSellerProductInput = {
  categoryId: string;
  slug: string;
  name: string;
  description?: string | null;
  priceCents: number;
  currency: string;
  stock: number;
};
```

### 2. Новый файл `apps/mercato-api/src/modules/products/products.write.ts`

```ts
import type { Prisma } from '@prisma/client';
import type { CreateSellerProductInput } from './products.types';

export function buildCreateProductData(
  input: CreateSellerProductInput,
  sellerId: string,
): Prisma.ProductCreateInput {
  return {
    seller: { connect: { id: sellerId } },
    category: { connect: { id: input.categoryId } },
    slug: input.slug,
    name: input.name,
    description: input.description ?? null,
    priceCents: input.priceCents,
    currency: input.currency.toUpperCase(),
    stock: input.stock,
  };
}
```

### 3. Новые private методы в `ProductsService` (добавь в класс)

Добавь импорты в начало `products.service.ts`:

```ts
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../common/errors';
import { buildCreateProductData } from './products.write';
import type { CreateSellerProductInput, OwnedProductRecord } from './products.types';
```

Добавь методы в класс `ProductsService`:

```ts
private async checkOwnership(
  productId: string,
  sellerId: string,
): Promise<OwnedProductRecord> {
  const product = await this.db.product.findFirst({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
    },
    select: {
      id: true,
      sellerId: true,
      deletedAt: true,
      updatedAt: true,
    },
  });

  if (!product) throw new NotFoundError('Product not found');
  return product;
}

async createSellerProduct(
  sellerId: string,
  input: CreateSellerProductInput,
): Promise<PublicProductRecord> {
  try {
    const data = buildCreateProductData(input, sellerId);
    const product = await this.db.product.create({
      data,
      select: productPublicSelect,
    });
    return mapProductToPublicRecord(product);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new ConflictError('A product with this slug already exists');
    }
    throw err;
  }
}
```

### 4. POST handler в `seller.products.router.ts`

Добавь импорты в `seller.products.router.ts`:

```ts
import { validate } from '../../middleware/validate.middleware';
import { createSellerProductBodySchema, sellerProductParamsSchema } from './products.write.schemas';
import type { CreateSellerProductInput } from './products.types';
```

Добавь route внутри `createSellerProductsRouter` после `router.use(requireSeller(...))`:

```ts
router.post(
  '/',
  validate({ body: createSellerProductBodySchema }),
  async (req, res, next) => {
    try {
      const { sellerId } = res.locals.sellerContext;
      const input = res.locals.validated.body as CreateSellerProductInput;
      const product = await deps.productsService.createSellerProduct(sellerId, input);
      res.status(201).json({
        apiVersion: 'v1',
        data: product,
        error: null,
        requestId: res.locals.requestId,
      });
    } catch (err) {
      next(err);
    }
  },
);
```
