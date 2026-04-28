import express, { type Express } from "express";

import { requestLogger } from "./middleware/requestLogger";
import { healthRouter } from "./routes/health";

export function createApp(): Express {
	const app = express();

	app.use(express.json());

	app.use(requestLogger);

	app.use(healthRouter);

	return app;
}
