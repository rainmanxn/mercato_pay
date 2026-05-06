import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { createProductsControllers } from './products.controller';
import {
	productByIdParamsSchema,
	productListQuerySchema,
} from './products.schemas';
import type { ProductsService } from './products.service';

export function createProductsRouter(productsService: ProductsService): Router {
	const router = Router();
	const { handleListProducts, handleGetProductById } =
		createProductsControllers(productsService);

	router.get(
		'/',
		validate({ query: productListQuerySchema }),
		handleListProducts,
	);
	router.get(
		'/:id',
		validate({ params: productByIdParamsSchema }),
		handleGetProductById,
	);

	return router;
}
