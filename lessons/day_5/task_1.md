# Day 5 · Task 1

## Цель

Перевести Day 5 на class-based service pattern и ручной dependency injection, чтобы write-side не строился поверх случайных глобальных импортов.

После этой задачи в проекте должны появиться или измениться:

- `apps/mercato-api/src/modules/products/products.service.ts` как `class ProductsService`;
- `apps/mercato-api/src/modules/auth/auth.service.ts` как временный auth stub;
- `apps/mercato-api/src/modules/auth/auth.types.ts` с типом `SellerContext`;
- `apps/mercato-api/src/modules/products/products.router.ts` как factory router;
- `apps/mercato-api/src/modules/products/seller.products.router.ts` как новый router-скелет для write-side;
- `apps/mercato-api/src/app.ts`, где сервисы создаются вручную и передаются в роуты.

## Что уже есть в репозитории

Прежде чем начинать, посмотри на текущую картину:

- в `products.service.ts` сейчас лежат обычные функции `listProducts()` и `getProductById()`;
- эти функции напрямую делают `import { prisma } from '../../db/prisma'`;
- `products.router.ts` экспортирует уже собранный `Router`, а не функцию-фабрику;
- `app.ts` просто подключает готовые роуты;
- отдельного модуля `auth/` пока нет;
- `UnauthorizedError` уже существует в `apps/mercato-api/src/common/errors.ts`, создавать его заново не нужно.

Идея Day 5 не в том, чтобы «написать классы ради классов». Идея в том, чтобы зависимость от базы данных и auth-контекста стала явной.

## Что должно получиться к концу задачи

В конце этого шага архитектура должна читаться так:

1. `createApp()` создает `ProductsService` и `AuthService`.
2. `createApp()` передает их в роуты.
3. read-side router использует `ProductsService` для старых read endpoints.
4. seller write-side router использует и `ProductsService`, и `AuthService`.
5. ни controller, ни service больше не тянут глобальный `prisma` «из воздуха».

## Важные термины простыми словами

### Что такое service

Service — это слой, где живет бизнес-логика. Не HTTP-детали, не `req/res`, не формат маршрута, а именно логика работы с данными.

Пример:

- «прочитать query params и отправить JSON» — это работа controller;
- «собрать Prisma `where`, сходить в БД и вернуть типизированный результат» — это работа service.

### Что такое dependency injection

Dependency injection — это когда объект не создает свои зависимости сам, а получает их снаружи.

Плохо:

```ts
import { prisma } from '../../db/prisma';

export async function listProducts() {
  return prisma.product.findMany();
}
```

Лучше:

```ts
export class ProductsService {
  constructor(private readonly db: PrismaClient) {}
}
```

Почему второй вариант лучше:

- сразу видно, от чего зависит сервис;
- сервис легче тестировать;
- сервис легче переносится в NestJS, где container будет делать то же самое автоматически.

### Что такое auth stub

Stub — это временная, упрощенная реализация.

На Day 5 у нас еще нет JWT и login flow. Значит настоящий auth еще не готов. Но seller write endpoints уже требуют понимания, **от чьего имени** выполняется операция.

Поэтому мы временно используем заголовок `x-seller-id` и маленький `AuthService`, который проверяет: seller с таким id вообще существует или нет.

Это временное решение. На Day 6 его заменит настоящий auth flow.

## Файлы, с которыми ты работаешь

Основные файлы этого задания:

- `apps/mercato-api/src/modules/products/products.service.ts`
- `apps/mercato-api/src/modules/products/products.controller.ts`
- `apps/mercato-api/src/modules/products/products.router.ts`
- `apps/mercato-api/src/modules/products/seller.products.router.ts` — новый файл
- `apps/mercato-api/src/modules/auth/auth.service.ts` — новый файл
- `apps/mercato-api/src/modules/auth/auth.types.ts` — новый файл
- `apps/mercato-api/src/app.ts`

## Шаг 1. Преврати `products.service.ts` в класс

Было:

```ts
import { prisma } from '../../db/prisma';

export async function listProducts(...) { ... }
export async function getProductById(...) { ... }
```

Должно стать примерно так:

```ts
import type { PrismaClient } from '@prisma/client';

export class ProductsService {
  constructor(private readonly db: PrismaClient) {}

  async listProducts(query: ProductListQuery): Promise<ProductsListResponse> {
    // логика чтения списка
  }

  async getProductById(id: string): Promise<PublicProductRecord> {
    // логика чтения одного товара
  }
}
```

Что важно понять:

- `ProductsService` **не знает**, откуда взялся `db`;
- это решает внешний код (`app.ts`);
- сам сервис отвечает только за свою предметную область: products.

## Шаг 2. Сделай read-side controller factory function

Раньше controller мог импортировать сервис-функции напрямую.

После перехода на класс это удобнее собрать как фабрику:

```ts
export function createProductsControllers(productsService: ProductsService) {
  const handleListProducts: RequestHandler = async (req, res) => {
    const query = res.locals.validated.query as ProductListQuery;
    const result = await productsService.listProducts(query);
    // вернуть JSON
  };

  const handleGetProductById: RequestHandler<ProductByIdParams> = async (
    req,
    res,
  ) => {
    const { id } = res.locals.validated.params as ProductByIdParams;
    const product = await productsService.getProductById(id);
    // вернуть JSON
  };

  return { handleListProducts, handleGetProductById };
}
```

Почему это удобно:

- ты один раз передаешь `productsService`;
- handlers замыкаются на него;
- не нужен глобальный singleton внутри controller.

## Шаг 3. Сделай `products.router.ts` factory router

Вместо готового singleton router экспортируй функцию:

```ts
export function createProductsRouter(productsService: ProductsService): Router {
  const router = Router();
  const { handleListProducts, handleGetProductById } =
    createProductsControllers(productsService);

  router.get('/', validate({ query: productListQuerySchema }), handleListProducts);
  router.get('/:id', validate({ params: productByIdParamsSchema }), handleGetProductById);

  return router;
}
```

### Что такое factory router

Это просто функция, которая принимает зависимости и возвращает готовый `Router`.

То есть не:

```ts
export const productsRouter = Router();
```

а:

```ts
export function createProductsRouter(...) {
  const router = Router();
  return router;
}
```

Для новичка это хороший момент: в Express роуты тоже можно собирать как обычные функции. Не обязательно держать их глобальными переменными.

## Шаг 4. Создай временный `AuthService`

Новый файл:

```txt
apps/mercato-api/src/modules/auth/auth.service.ts
```

Новый тип:

```txt
apps/mercato-api/src/modules/auth/auth.types.ts
```

Минимальный тип:

```ts
export type SellerContext = {
  sellerId: string;
};
```

Минимальный сервис:

```ts
import type { PrismaClient } from '@prisma/client';
import { UnauthorizedError } from '../../common/errors';
import type { SellerContext } from './auth.types';

export class AuthService {
  constructor(private readonly db: PrismaClient) {}

  async requireSellerById(sellerId: string): Promise<SellerContext> {
    const seller = await this.db.seller.findUnique({
      where: { id: sellerId },
      select: { id: true },
    });

    if (!seller) {
      throw new UnauthorizedError('Seller not found');
    }

    return { sellerId: seller.id };
  }
}
```

Обрати внимание на две вещи:

- сервис смотрит именно в таблицу `Seller`, а не `User`;
- никакого поля `role` в текущей Prisma-схеме нет, значит проверка через `role === 'SELLER'` здесь была бы неправильной.

## Шаг 5. Создай seller router-скелет

Новый файл:

```txt
apps/mercato-api/src/modules/products/seller.products.router.ts
```

Пока в нем не нужно реализовывать все handlers Day 5. На этом шаге достаточно:

- описать зависимости router-а;
- сделать middleware `requireSeller(...)`;
- подключить его через `router.use(...)`;
- оставить место под будущие `POST`, `PATCH`, `DELETE` endpoints.

Ориентир:

```ts
type Deps = {
  productsService: ProductsService;
  authService: AuthService;
};

function requireSeller(authService: AuthService): RequestHandler {
  return async (req, res, next) => {
    try {
      const sellerId = req.headers['x-seller-id'];

      if (typeof sellerId !== 'string' || !sellerId) {
        next(new UnauthorizedError('x-seller-id header required'));
        return;
      }

      res.locals.sellerContext = await authService.requireSellerById(sellerId);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function createSellerProductsRouter(deps: Deps): Router {
  const router = Router();
  router.use(requireSeller(deps.authService));
  return router;
}
```

### Почему `x-seller-id` — это локальное временное решение

Это не канонический production auth flow.

Это:

```txt
Local Architecture Enhancement - not part of the canonical Build Delta in CURRICULUM.md v3.
```

Оно нужно только для того, чтобы честно отрабатывать Day 5 до появления настоящего JWT auth на Day 6.

## Шаг 6. Свяжи всё в `app.ts`

В `createApp()` нужно вручную создать сервисы и передать их в router factories.

Ориентир:

```ts
import { prisma } from './db/prisma';
import { AuthService } from './modules/auth/auth.service';
import { createProductsRouter } from './modules/products/products.router';
import { ProductsService } from './modules/products/products.service';
import { createSellerProductsRouter } from './modules/products/seller.products.router';

export function createApp(): Express {
  const app = express();

  const productsService = new ProductsService(prisma);
  const authService = new AuthService(prisma);

  app.use(`${API_V1_PREFIX}/products`, createProductsRouter(productsService));
  app.use(
    `${API_V1_PREFIX}/seller/products`,
    createSellerProductsRouter({ productsService, authService }),
  );

  return app;
}
```

Это и есть DI by hand: никакого фреймворка, только обычный TypeScript и обычные функции.

## Подводные камни

### Ошибка 1. Смотреть seller в `User`

В текущем проекте продавец — это отдельная таблица `Seller`, связанная с `User`. Поэтому временный auth stub должен проверять существование seller именно там.

### Ошибка 2. Оставить `import { prisma }` внутри сервиса

Если ты завернул функции в класс, но внутри класса все равно импортируешь глобальный `prisma`, то DI не случился. Ты просто переписал синтаксис, не архитектуру.

### Ошибка 3. Делать write-side router как singleton

Если `seller.products.router.ts` не принимает зависимости аргументом, тебе снова придется тянуть сервисы глобально, а это ломает весь смысл шага.

## Как проверить

Проверь по шагам:

1. `products.service.ts` больше не импортирует `prisma` напрямую.
2. `app.ts` создает `new ProductsService(prisma)` и `new AuthService(prisma)`.
3. `products.router.ts` экспортирует функцию `createProductsRouter(...)`.
4. `seller.products.router.ts` экспортирует функцию `createSellerProductsRouter(...)`.
5. старые read endpoints продолжают работать:

```bash
curl -i http://localhost:3000/api/v1/products
curl -i http://localhost:3000/api/v1/products/PRODUCT_ID
```

Если read-side сломался после рефактора, значит проблема не в Day 5 бизнес-логике, а в wiring слоев.

## Короткий чеклист

- [ ] `ProductsService` стал классом
- [ ] `AuthService` создан и проверяет существование seller по `id`
- [ ] `SellerContext` описан отдельным типом
- [ ] read-side controller и router переведены на factory pattern
- [ ] seller write-side router создан как новый factory router
- [ ] `app.ts` создает сервисы вручную и передает их в роуты
