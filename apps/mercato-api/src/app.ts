import express, { type Express } from 'express';
import { healthRouter } from './health/health.router';
import { errorMiddleware } from './middleware/error.middleware';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { requestLogger } from './middleware/request-logger';
import { categoriesRouter } from './modules/categories/categories.router';
import { productsRouter } from './modules/products/products.router';
import { API_V1_PREFIX } from './routes/api-prefix';

export function createApp(): Express {
	const app = express();

	app.use(express.json());
	app.use(requestIdMiddleware);

	app.use(requestLogger);

	app.use(healthRouter);
	app.use(`${API_V1_PREFIX}/products`, productsRouter);
	app.use(`${API_V1_PREFIX}/categories`, categoriesRouter);
	app.use(errorMiddleware);

	return app;
}
