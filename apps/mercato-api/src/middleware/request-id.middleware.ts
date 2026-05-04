import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const UUID_RE =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getHeaderRequestId(value?: string | string[]): string | null {
	const candidate =
		typeof value === 'string'
			? value.trim()
			: Array.isArray(value)
				? (value.find((v) => v.trim().length > 0)?.trim() ?? null)
				: null;

	return candidate && UUID_RE.test(candidate) ? candidate : null;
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
