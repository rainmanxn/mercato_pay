import express, { type Express } from 'express';
import { prisma } from './db/prisma';
import { healthRouter } from './health/health.router';
import { errorMiddleware } from './middleware/error.middleware';
import { notFoundMiddleware } from './middleware/not-found.middleware';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { requestLogger } from './middleware/request-logger';
import { AuthService } from './modules/auth/auth.service';
import { categoriesRouter } from './modules/categories/categories.router';
import { createProductsRouter } from './modules/products/products.router';
import { ProductsService } from './modules/products/products.service';
import { createSellerProductsRouter } from './modules/products/seller.products.router';
import { API_V1_PREFIX } from './routes/api-prefix';

export function createApp(): Express {
	const app = express();

	const productsService = new ProductsService(prisma);
	const authService = new AuthService(prisma);

	app.use(express.json({ limit: '256kb' }));
	app.use(requestIdMiddleware);
	app.use(requestLogger);

	app.use(healthRouter);

	app.use(`${API_V1_PREFIX}/products`, createProductsRouter(productsService));
	app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);
	app.use(
		`${API_V1_PREFIX}/seller/products`,
		createSellerProductsRouter({ productsService, authService }),
	);

	app.use(notFoundMiddleware);
	app.use(errorMiddleware);

	return app;
}
