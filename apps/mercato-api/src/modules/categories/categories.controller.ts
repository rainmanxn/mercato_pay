import type { RequestHandler } from 'express';

import { listCategories } from './categories.service';

export const handleListCategories: RequestHandler = async (_req, res) => {
	const categories = await listCategories();

	res.json({
		apiVersion: 'v1',
		data: categories,
		error: null,
		requestId: res.locals.requestId as string,
	});
};
