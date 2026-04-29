import express, { type Express } from "express";
import { errorMiddleware } from "./middleware/error.middleware";
import { requestIdMiddleware } from "./middleware/request-id.middleware";
import { requestLogger } from "./middleware/request-logger";
import { healthRouter } from "./routes/health";

export function createApp(): Express {
	const app = express();

	app.use(express.json());
	app.use(requestIdMiddleware);

	app.use(requestLogger);

	app.use(healthRouter);

	app.use(errorMiddleware);

	return app;
}
