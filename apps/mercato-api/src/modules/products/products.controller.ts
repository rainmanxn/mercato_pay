import type { RequestHandler } from 'express';

import { getProductById, listProducts } from './products.service';
import type { ProductByIdParams } from './products.types';

export const handleListProducts: RequestHandler = async (
	_req,
	res,
): Promise<void> => {
	const productsList = await listProducts();

	res.json({ data: productsList, error: null });
};

export const handleGetProductById: RequestHandler<ProductByIdParams> = async (
	req,
	res,
): Promise<void> => {
	const currentProduct = await getProductById(req.params.id);

	res.json({ data: currentProduct, error: null });
};
