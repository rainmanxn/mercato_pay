import { Router } from 'express';

import {
	handleGetProductById,
	handleListProducts,
} from './products.controller';

export const productsRouter = Router();

productsRouter.get('/', handleListProducts);
productsRouter.get('/:id', handleGetProductById);
