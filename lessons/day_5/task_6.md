# Day 5 · Task 6

## Цель

Закрыть два самых чувствительных seller mutation endpoint дня:

- `PATCH /api/v1/seller/products/:id/stock`
- `DELETE /api/v1/seller/products/:id`

Именно здесь сходятся ownership, non-negative inventory, soft delete и audit log.

## Почему эти endpoints вынесены отдельно

`stock` и `delete` выглядят как маленькие мутации, но на практике это самые “опасные” точки write-side:

- stock влияет на будущий checkout;
- delete влияет на видимость товара во всей системе;
- оба endpoint часто вызываются повторно;
- оба должны быть хорошо объяснимы в операционном и security смысле.

## Что именно нужно сделать

### 1. Реализуй `PATCH /seller/products/:id/stock`

Этот endpoint должен принимать только:

```json
{ "stock": 7 }
```

И больше ничего.

Минимальная service-логика:

1. проверить ownership;
2. провалидировать stock через DTO;
3. не допустить отрицательное значение;
4. при no-op вернуть текущую сущность без update;
5. при реальном изменении обновить товар и вернуть public shape.

Почему stock endpoint нужен отдельно:

- inventory rules читаются отдельно от общего edit form;
- audit запись становится понятнее;
- позже тут легко добавлять reservation / stock movement patterns.

### 2. Реализуй `DELETE /seller/products/:id` как soft delete

Day 5 требует именно soft delete, а не hard delete.

Значит delete method должен делать примерно это:

```ts
await this.db.product.update({
  where: { id: product.id },
  data: {
    deletedAt: new Date(),
  },
});
```

Но перед этим обязательно:

- пройти ownership check;
- убедиться, что уже deleted product не ломает повторный вызов;
- решить, что считать idempotent delete.

Практичное правило для этого дня:

- если product уже soft-deleted и read-side его не находит, endpoint может продолжать отвечать `404`;
- это согласовано с правилом “чужой и отсутствующий товар indistinguishable”.

### 3. Добавь audit log emission

Production Upgrade прямо требует audit event на seller mutations:

- create
- update
- stock change
- soft delete

Для Day 5 достаточно минимального foundation.

Если полноценной audit infra еще нет, сделай прагматичный первый шаг:

- отдельный helper / service method;
- structured log через Pino;
- обязательные поля: `event`, `sellerId`, `productId`, `requestId`.

Направление:

```ts
logger.info(
  {
    event: 'product.stock_updated',
    sellerId,
    productId,
    requestId,
  },
  'Seller product mutation',
);
```

Это не заменяет будущий audit store, но уже дает:

- наблюдаемость;
- расследование инцидентов;
- traceable mutation history в логах.

### 4. Продумай response contract для delete

Есть два нормальных варианта:

1. `200` с удаленной сущностью в `data`;
2. `204 No Content`.

> **Что такое `204 No Content`?** — HTTP статус, означающий "успешно, но ответа нет". Сервер не возвращает body вообще. Удобно для операций удаления, но ломает единый response envelope, если везде остальные endpoints возвращают `{ data, requestId }`.

Для текущего repo лучше выбрать `200` с envelope, если хочешь сохранить единый response shape.

Почему это удобно:

- проще не ломать существующий API style;
- можно вернуть id, deletedAt и requestId;
- фронтенду проще синхронизировать optimistic state.

Если выберешь `204`, нужно отдельно объяснить, как это сочетается с общим response envelope rule.

### 5. Подумай о read-after-delete behavior

Сразу после soft delete:

- `GET /api/v1/products/:id` должен вернуть `404`;
- товар должен исчезнуть из `GET /api/v1/products`;
- повторная попытка seller edit/update/delete должна вести себя предсказуемо.

Это важнее, чем сам `deletedAt` field.

## Boss Fight note

Day 5 Boss Fight прямо сфокусирован на stock update.

Эндпоинт должен доказать три вещи одновременно:

1. отрицательный stock режется controlled `422`;
2. чужой и отсутствующий product дают одинаковый `404`;
3. успешный ответ содержит request ID и public product payload.

Если хотя бы один из этих пунктов не выполнен, Boss Fight фактически не закрыт.

**Как проверить curl-ом** (замени `PRODUCT_ID` и `SELLER_ID` на реальные значения из seed):

```bash
# 1. Успешный stock update
curl -X PATCH http://localhost:3000/api/v1/seller/products/PRODUCT_ID/stock \
  -H "Content-Type: application/json" \
  -H "x-seller-id: SELLER_ID" \
  -d '{"stock": 7}'

# 2. Отрицательный stock — должен вернуть 422
curl -X PATCH http://localhost:3000/api/v1/seller/products/PRODUCT_ID/stock \
  -H "Content-Type: application/json" \
  -H "x-seller-id: SELLER_ID" \
  -d '{"stock": -1}'

# 3. Чужой продукт — должен вернуть 404 (замени SELLER_ID на другой)
curl -X PATCH http://localhost:3000/api/v1/seller/products/PRODUCT_ID/stock \
  -H "Content-Type: application/json" \
  -H "x-seller-id: OTHER_SELLER_ID" \
  -d '{"stock": 7}'

# 4. Несуществующий продукт — тот же 404, что и в п.3
curl -X PATCH http://localhost:3000/api/v1/seller/products/00000000-0000-0000-0000-000000000000/stock \
  -H "Content-Type: application/json" \
  -H "x-seller-id: SELLER_ID" \
  -d '{"stock": 7}'
```

## Как проверить

- `PATCH /seller/products/:id/stock` не принимает отрицательные значения;
- `DELETE /seller/products/:id` делает soft delete, а не hard delete;
- после delete товар исчезает из read endpoints;
- mutation logs содержат `sellerId`, `productId`, `requestId`;
- повторные вызовы ведут себя предсказуемо и без лишних side-effects.

## Короткий чеклист

- [ ] stock update выделен в отдельный endpoint
- [ ] negative stock дает controlled `422`
- [ ] delete реализован как soft delete через `deletedAt`
- [ ] audit log foundation добавлен для stock/delete
- [ ] read-after-delete behavior проверен и объясним

---

## Подсказка: полная реализация

### 1. Новые методы в `ProductsService`

Добавь импорт logger в `products.service.ts`:

```ts
import { logger } from '../../config/logger';
```

Добавь в класс `ProductsService`:

```ts
async updateSellerProductStock(
  productId: string,
  sellerId: string,
  stock: number,
  requestId: string,
): Promise<PublicProductRecord> {
  const current = await this.fetchCurrentProduct(productId, sellerId);

  if (current.stock === stock) {
    // No-op: stock не изменился
    const existing = await this.db.product.findFirst({
      where: { id: productId },
      select: productPublicSelect,
    });
    return mapProductToPublicRecord(existing!);
  }

  const updated = await this.db.product.update({
    where: { id: productId },
    data: { stock },
    select: productPublicSelect,
  });

  logger.info(
    { event: 'product.stock_updated', sellerId, productId, requestId },
    'Seller product mutation',
  );

  return mapProductToPublicRecord(updated);
}

async deleteSellerProduct(
  productId: string,
  sellerId: string,
  requestId: string,
): Promise<{ id: string; deletedAt: string }> {
  // checkOwnership убедится, что продукт существует и принадлежит этому seller
  const product = await this.checkOwnership(productId, sellerId);

  const deleted = await this.db.product.update({
    where: { id: product.id },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });

  logger.info(
    { event: 'product.deleted', sellerId, productId, requestId },
    'Seller product mutation',
  );

  return {
    id: deleted.id,
    deletedAt: deleted.deletedAt!.toISOString(),
  };
}
```

### 2. Полный `seller.products.router.ts` со всеми 4 routes

```ts
import { Router } from 'express';
import type { RequestHandler } from 'express';
import { UnauthorizedError } from '../../common/errors';
import { validate } from '../../middleware/validate.middleware';
import type { AuthService } from '../auth/auth.service';
import type { SellerContext } from '../auth/auth.types';
import type { ProductsService } from './products.service';
import type { CreateSellerProductInput, UpdateSellerProductInput } from './products.types';
import {
  createSellerProductBodySchema,
  sellerProductParamsSchema,
  updateSellerProductBodySchema,
  updateSellerProductStockBodySchema,
} from './products.write.schemas';

type Deps = {
  productsService: ProductsService;
  authService: AuthService;
};

declare module 'express-serve-static-core' {
  interface Locals {
    sellerContext: SellerContext;
  }
}

function requireSeller(authService: AuthService): RequestHandler {
  return async (req, res, next) => {
    try {
      const sellerId = req.headers['x-seller-id'];
      if (typeof sellerId !== 'string' || !sellerId) {
        return next(new UnauthorizedError('x-seller-id header required'));
      }
      res.locals.sellerContext = await authService.requireSellerById(sellerId);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function createSellerProductsRouter(deps: Deps): Router {
  const router = Router();

  // Все routes требуют валидного seller
  router.use(requireSeller(deps.authService));

  // POST /api/v1/seller/products — создать товар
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

  // PATCH /api/v1/seller/products/:id/stock — обновить остаток
  // ВАЖНО: этот route должен быть РАНЬШЕ PATCH /:id,
  // иначе Express воспримет "stock" как значение :id
  router.patch(
    '/:id/stock',
    validate({ params: sellerProductParamsSchema, body: updateSellerProductStockBodySchema }),
    async (req, res, next) => {
      try {
        const { sellerId } = res.locals.sellerContext;
        const { id } = res.locals.validated.params as { id: string };
        const { stock } = res.locals.validated.body as { stock: number };
        const product = await deps.productsService.updateSellerProductStock(
          id,
          sellerId,
          stock,
          res.locals.requestId,
        );
        res.json({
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

  // PATCH /api/v1/seller/products/:id — обновить поля товара
  router.patch(
    '/:id',
    validate({ params: sellerProductParamsSchema, body: updateSellerProductBodySchema }),
    async (req, res, next) => {
      try {
        const { sellerId } = res.locals.sellerContext;
        const { id } = res.locals.validated.params as { id: string };
        const input = res.locals.validated.body as UpdateSellerProductInput;
        const product = await deps.productsService.updateSellerProduct(id, sellerId, input);
        res.json({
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

  // DELETE /api/v1/seller/products/:id — soft delete
  router.delete(
    '/:id',
    validate({ params: sellerProductParamsSchema }),
    async (req, res, next) => {
      try {
        const { sellerId } = res.locals.sellerContext;
        const { id } = res.locals.validated.params as { id: string };
        const result = await deps.productsService.deleteSellerProduct(
          id,
          sellerId,
          res.locals.requestId,
        );
        res.json({
          apiVersion: 'v1',
          data: result,
          error: null,
          requestId: res.locals.requestId,
        });
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}
```

> **Порядок routes важен:** `PATCH /:id/stock` должен стоять ДО `PATCH /:id`. Если поставить наоборот, Express будет матчить `/stock` как значение `:id` и вызывать не тот handler.
