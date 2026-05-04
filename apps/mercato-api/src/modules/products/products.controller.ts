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
	_req,
	res,
): Promise<void> => {
	const { id } = res.locals.validated.params as ProductByIdParams;
	const product = await getProductById(id);

	res.json({
		apiVersion: 'v1',
		data: product,
		error: null,
		requestId: res.locals.requestId,
	});
};
