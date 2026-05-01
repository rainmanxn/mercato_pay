import type { RequestHandler } from 'express';

import { getProductById, listProducts } from './products.service';
import type { ProductByIdParams, ProductListQuery } from './products.types';

export const handleListProducts: RequestHandler = async (
	_req,
	res,
): Promise<void> => {
	const query = res.locals.validated.query as ProductListQuery;
	const productsList = await listProducts(query);

	res.json({
		apiVersion: 'v1',
		...productsList,
		error: null,
		requestId: res.locals.requestId,
	});
};

export const handleGetProductById: RequestHandler<ProductByIdParams> = async (
	req,
	res,
): Promise<void> => {
	const currentProduct = await getProductById(req.params.id);

	res.json({ data: currentProduct, error: null });
};
