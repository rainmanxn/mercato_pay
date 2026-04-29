import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

function getHeaderRequestId(value?: string | string[]): string | null {
	if (typeof value === 'string') {
		const trimmed = value.trim();
		return trimmed.length > 0 ? trimmed : null;
	}

	if (Array.isArray(value)) {
		const firstValid = value.find((item) => item.trim().length > 0);
		return firstValid ?? null;
	}

	return null;
}

export function requestIdMiddleware(
	req: Request,
	res: Response,
	next: NextFunction,
): void {
	const requestId =
		getHeaderRequestId(req.headers['x-request-id']) ?? randomUUID();

	req.id = requestId;
	res.locals.requestId = requestId;
	res.setHeader('x-request-id', requestId);

	next();
}
