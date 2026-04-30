import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { ValidationError } from '../common/errors';

type ValidationSchemas = {
	body?: ZodType;
	query?: ZodType;
	params?: ZodType;
};

export function validate(schemas: ValidationSchemas): RequestHandler {
	return (req, res, next) => {
		const parsedQuery = schemas.query?.safeParse(req.query);
		const parsedParams = schemas.params?.safeParse(req.params);
		const parsedBody = schemas.body?.safeParse(req.body);

		const failed = [parsedQuery, parsedParams, parsedBody].find(
			(result) => result && !result.success,
		);

		if (failed && !failed.success) {
			next(
				new ValidationError(
					'Request validation failed',
					failed.error.flatten(),
				),
			);
			return;
		}

		res.locals.validated = {
			query: parsedQuery?.success ? parsedQuery.data : undefined,
			params: parsedParams?.success ? parsedParams.data : undefined,
			body: parsedBody?.success ? parsedBody.data : undefined,
		};

		next();
	};
}
