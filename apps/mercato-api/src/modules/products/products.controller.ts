import { NotFoundError } from '../../common/errors';

const products = [
	{ id: 'p1', name: 'Coffee', priceCents: 1500 },
	{ id: 'p2', name: 'Tea', priceCents: 900 },
];

export function listProducts(): typeof products {
	return products;
}

export function getProductById(id: string): (typeof products)[number] {
	const product = products.find((item) => item.id === id);

	if (!product) {
		throw new NotFoundError('Product not found');
	}

	return product;
}
