import { NotFoundError } from '../../common/errors';
import { prisma } from '../../db/prisma';
import type { ProductRecord } from './products.types';

export async function listProducts(): Promise<ProductRecord[]> {
	return prisma.product.findMany({
		orderBy: { createdAt: 'desc' },
	});
}

export async function getProductById(id: string): Promise<ProductRecord> {
	const product = await prisma.product.findUnique({
		where: { id },
	});

	if (!product) {
		throw new NotFoundError('Product not found');
	}

	return product;
}
