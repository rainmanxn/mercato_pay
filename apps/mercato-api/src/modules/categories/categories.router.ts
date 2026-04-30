import { Router } from 'express';

import { handleListCategories } from './categories.controller';

export const categoriesRouter = Router();

categoriesRouter.get('/', handleListCategories);
