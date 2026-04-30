import type { RequestHandler } from 'express';

import { getProductById, listProducts } from './products.service';
import type { ProductByIdParams } from './products.types';

export const handleListProducts: RequestHandler = async (
	_req,
	res,
): Promise<void> => {
	res.json({ data: await listProducts(), error: null });
};

export const handleGetProductById: RequestHandler<ProductByIdParams> = async (
	req,
	res,
): Promise<void> => {
	res.json({ data: await getProductById(req.params.id), error: null });
};
