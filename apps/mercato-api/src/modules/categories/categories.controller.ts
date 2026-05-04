import type { RequestHandler } from 'express';

import { setCatalogCacheHeaders } from '../../common/http-cache';
import { listCategories } from './categories.service';

export const handleListCategories: RequestHandler = async (_req, res) => {
	const categories = await listCategories();

	setCatalogCacheHeaders(res);

	res.json({
		apiVersion: 'v1',
		data: categories,
		error: null,
		requestId: res.locals.requestId as string,
	});
};
