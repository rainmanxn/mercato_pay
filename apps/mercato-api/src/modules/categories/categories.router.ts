import { Router } from 'express';

import { listCategories } from './categories.controller';

export const categoriesRouter = Router();

categoriesRouter.get('/', (_req, res) => {
	res.json({ data: listCategories(), error: null });
});
