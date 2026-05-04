import type { RequestHandler } from 'express';

import { setCatalogCacheHeaders } from '../../common/http-cache';
import {
	buildProductEtag,
	buildProductsListEtag,
	isEtagMatch,
} from './products.http';
import { getProductById, listProducts } from './products.service';
import type { ProductByIdParams, ProductListQuery } from './products.types';

export const handleListProducts: RequestHandler = async (
	req,
	res,
): Promise<void> => {
	const query = res.locals.validated.query as ProductListQuery;
	const productsList = await listProducts(query);

	setCatalogCacheHeaders(res);

	const etag = buildProductsListEtag({
		query,
		data: productsList.data,
		nextCursor: productsList.nextCursor,
	});

	res.setHeader('ETag', etag);

	if (isEtagMatch(req.headers['if-none-match'], etag)) {
		res.status(304).end();
		return;
	}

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
	const { id } = res.locals.validated.params as ProductByIdParams;
	const product = await getProductById(id);

	setCatalogCacheHeaders(res);

	const etag = buildProductEtag(product);

	res.setHeader('ETag', etag);

	if (isEtagMatch(req.headers['if-none-match'], etag)) {
		res.status(304).end();
		return;
	}

	res.json({
		apiVersion: 'v1',
		data: product,
		error: null,
		requestId: res.locals.requestId,
	});
};
