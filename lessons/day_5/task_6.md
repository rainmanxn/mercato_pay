# Day 5 · Task 6

## Цель

Закрыть два самых чувствительных seller mutation endpoint дня:

- `PATCH /api/v1/seller/products/:id/stock`
- `DELETE /api/v1/seller/products/:id`

Именно здесь сходятся ownership, inventory rules, soft delete и audit logging.

## Почему эти endpoints выделены отдельно

Общий PATCH редактирует карточку товара.

А вот эти две операции уже ближе к operational behavior:

- stock влияет на доступность товара для будущего checkout;
- delete влияет на видимость товара во всем каталоге;
- обе операции важно уметь расследовать по логам.

Поэтому Day 5 отделяет их от общего edit endpoint.

## Что уже должно быть готово

До Task 6 у тебя должны уже существовать:

- `updateSellerProductStockBodySchema` из Task 2;
- `checkOwnership(...)` и `fetchCurrentProduct(...)` из предыдущих задач;
- soft delete поле `deletedAt` и read-side filtering;
- `logger` из `apps/mercato-api/src/config/logger.ts`.

## Шаг 1. Реализуй `updateSellerProductStock(...)`

У этого метода очень узкая ответственность: поменять только `stock`.

Ориентир:

```ts
async updateSellerProductStock(
  productId: string,
  sellerId: string,
  stock: number,
  requestId: string,
): Promise<PublicProductRecord> {
  const current = await this.fetchCurrentProduct(productId, sellerId);

  if (current.stock === stock) {
    const existing = await this.db.product.findFirst({
      where: { id: productId, sellerId, deletedAt: null },
      select: productPublicSelect,
    });

    if (!existing) {
      throw new NotFoundError('Product not found');
    }

    return mapProductToPublicRecord(existing);
  }

  const updated = await this.db.product.update({
    where: { id: productId },
    data: { stock },
    select: productPublicSelect,
  });

  logger.info(
    {
      event: 'product.stock_updated',
      sellerId,
      productId,
      requestId,
    },
    'Seller product mutation',
  );

  return mapProductToPublicRecord(updated);
}
```

### Почему здесь no-op тоже полезен

Если stock уже равен `7`, а клиент ещё раз прислал `{ "stock": 7 }`, нет смысла делать новый update и лишний раз трогать `updatedAt`.

## Шаг 2. Подключи `PATCH /:id/stock` в router

Важно: этот route должен стоять **до** общего `PATCH /:id`.

Почему:

- Express матчит routes сверху вниз;
- если сначала поставить `/:id`, то путь `/123/stock` попадет не туда.

Правильный порядок:

```ts
router.patch('/:id/stock', ...);
router.patch('/:id', ...);
```

Сам handler:

```ts
router.patch(
  '/:id/stock',
  validate({
    params: sellerProductParamsSchema,
    body: updateSellerProductStockBodySchema,
  }),
  async (req, res, next) => {
    try {
      const { sellerId } = res.locals.sellerContext;
      const { id } = res.locals.validated.params as SellerProductParams;
      const { stock } =
        res.locals.validated.body as UpdateSellerProductStockInput;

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
    } catch (error) {
      next(error);
    }
  },
);
```

## Шаг 3. Реализуй `deleteSellerProduct(...)` как soft delete

Здесь delete не удаляет строку физически. Он только ставит `deletedAt`.

Ориентир:

```ts
async deleteSellerProduct(
  productId: string,
  sellerId: string,
  requestId: string,
): Promise<{ id: string; deletedAt: string }> {
  const product = await this.checkOwnership(productId, sellerId);

  const deleted = await this.db.product.update({
    where: { id: product.id },
    data: { deletedAt: new Date() },
    select: { id: true, deletedAt: true },
  });

  logger.info(
    {
      event: 'product.deleted',
      sellerId,
      productId,
      requestId,
    },
    'Seller product mutation',
  );

  return {
    id: deleted.id,
    deletedAt: deleted.deletedAt!.toISOString(),
  };
}
```

## Шаг 4. Выбери response contract для delete

Есть два рабочих варианта:

1. `204 No Content`
2. `200 OK` с данными об удалении

Для текущего проекта лучше выбрать `200 OK`.

Почему:

- не ломается единый response envelope;
- можно вернуть `id`, `deletedAt`, `requestId`;
- проще проверять руками и тестами.

Пример handler-а:

```ts
router.delete(
  '/:id',
  validate({ params: sellerProductParamsSchema }),
  async (req, res, next) => {
    try {
      const { sellerId } = res.locals.sellerContext;
      const { id } = res.locals.validated.params as SellerProductParams;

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
    } catch (error) {
      next(error);
    }
  },
);
```

## Шаг 5. Добавь audit log foundation

На этом дне нам не нужен отдельный audit storage. Но нужен понятный structured log, который можно потом найти по `requestId`.

Минимальный формат события:

```ts
{
  event: 'product.stock_updated' | 'product.deleted',
  sellerId,
  productId,
  requestId,
}
```

Почему log всё-таки нужен уже сейчас:

- write-side без следа в логах тяжело расследовать;
- это уже кусок production-grade мышления;
- Day 5 прямо просит заложить foundation под audit trail.

## Важный нюанс про ручную проверку owner-mismatch

В текущем seed создается только **один** seller. Поэтому сценарий «чужой seller пытается обновить мой товар» руками через seed не воспроизводится сам по себе.

Для этого есть два нормальных пути:

1. использовать интеграционные тесты из Task 7, где fixture создает seller `alpha` и seller `beta`;
2. вручную создать второго seller через Prisma Studio или test helper.

Поэтому не пугайся, если для ручного `curl` owner-mismatch у тебя нет готового `OTHER_SELLER_ID` из коробки.

## Ручная проверка через `curl`

Успешный stock update:

```bash
curl -i -X PATCH http://localhost:3000/api/v1/seller/products/PRODUCT_ID/stock           -H "Content-Type: application/json"           -H "x-seller-id: SELLER_ID"           -d '{"stock": 7}'
```

Отрицательный stock должен дать `422`:

```bash
curl -i -X PATCH http://localhost:3000/api/v1/seller/products/PRODUCT_ID/stock           -H "Content-Type: application/json"           -H "x-seller-id: SELLER_ID"           -d '{"stock": -1}'
```

Delete endpoint:

```bash
curl -i -X DELETE http://localhost:3000/api/v1/seller/products/PRODUCT_ID           -H "x-seller-id: SELLER_ID"
```

После delete `GET /api/v1/products/PRODUCT_ID` должен вернуть `404`.

## Подводные камни

### Ошибка 1. Поставить `PATCH /:id` раньше `PATCH /:id/stock`

Тогда route matching сломается.

### Ошибка 2. Сделать hard delete

Это нарушает цель Day 5 и ломает последующие ожидания про soft delete.

### Ошибка 3. Логировать mutation без `requestId`

Тогда связь между HTTP-запросом и write-side событием теряется.

## Как проверить

После этого шага:

- `PATCH /:id/stock` принимает только `{ stock }`;
- отрицательный stock режется на validation boundary;
- `DELETE /:id` ставит `deletedAt`, а не удаляет строку;
- после delete товар исчезает из read endpoints;
- logs содержат `event`, `sellerId`, `productId`, `requestId`.

## Короткий чеклист

- [ ] реализован `updateSellerProductStock(...)`
- [ ] `PATCH /:id/stock` стоит в router раньше `PATCH /:id`
- [ ] реализован `deleteSellerProduct(...)` как soft delete
- [ ] delete endpoint возвращает `200` с envelope
- [ ] write-side мутации логируются через `logger.info(...)`
- [ ] read-after-delete behavior проверен вручную или тестами
