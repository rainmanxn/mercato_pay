import express, { type Express } from "express";
import { errorMiddleware } from "./middleware/error.middleware";
import { requestIdMiddleware } from "./middleware/request-id.middleware";
import { requestLogger } from "./middleware/request-logger";
import { API_V1_PREFIX } from "./routes/api-prefix";
import { categoriesRouter } from "./routes/categories";
import { healthRouter } from "./routes/health";
import { productsRouter } from "./routes/products";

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
