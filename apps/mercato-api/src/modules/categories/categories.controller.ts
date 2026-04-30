import type { RequestHandler } from 'express';

import { listCategories } from './categories.service';

export const handleListCategories: RequestHandler = async (_req, res) => {
	res.json({ data: await listCategories(), error: null });
};
