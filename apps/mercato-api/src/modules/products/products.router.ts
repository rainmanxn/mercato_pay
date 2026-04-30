import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import {
	handleGetProductById,
	handleListProducts,
} from './products.controller';
import {
	productByIdParamsSchema,
	productListQuerySchema,
} from './products.schemas';

export const productsRouter = Router();

productsRouter.get(
	'/',
	validate({ query: productListQuerySchema }),
	handleListProducts,
);
productsRouter.get(
	'/:id',
	validate({ params: productByIdParamsSchema }),
	handleGetProductById,
);
