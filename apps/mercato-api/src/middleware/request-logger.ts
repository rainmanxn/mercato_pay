import type { NextFunction, Request, Response } from "express";

import { logger } from "../config/logger";

type RequestLogLevel = "info" | "warn" | "error";

function getRequestLogLevel(statusCode: number): RequestLogLevel {
	if (statusCode >= 500) return "error";
	if (statusCode >= 400) return "warn";
	return "info";
}

export function requestLogger(
	req: Request,
	res: Response,
	next: NextFunction,
): void {
	const startedAt = Date.now();
	const requestId = req.id ?? res.locals.requestId;

	logger.info(
		{
			requestId,
			method: req.method,
			url: req.originalUrl,
		},
		"request started",
	);

	res.on("finish", () => {
		const durationMs = Date.now() - startedAt;
		const level = getRequestLogLevel(res.statusCode);

		logger[level](
			{
				requestId,
				method: req.method,
				url: req.originalUrl,
				statusCode: res.statusCode,
				durationMs,
			},
			"request completed",
		);
	});

	next();
}
