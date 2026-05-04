import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../common/errors';
import { logger } from '../config/logger';

export function errorMiddleware(
	error: unknown,
	req: Request,
	res: Response,
	_next: NextFunction,
): void {
	const requestId = req.id ?? res.locals.requestId ?? 'unknown';

	if (error instanceof AppError) {
		const level = error.statusCode >= 500 ? 'error' : 'warn';
		logger[level](
			{ requestId, code: error.code, statusCode: error.statusCode },
			error.message,
		);

		res.status(error.statusCode).json({
			error: {
				code: error.code,
				message: error.message,
				...(error.details !== undefined ? { details: error.details } : {}),
				requestId,
			},
		});
		return;
	}

	logger.error({ requestId, err: error }, 'Unhandled application error');

	res.status(500).json({
		error: {
			code: 'INTERNAL_SERVER_ERROR',
			message: 'Internal server error',
			requestId,
		},
	});
}
