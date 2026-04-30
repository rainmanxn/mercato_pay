import type { Product } from '@prisma/client';

export type ProductByIdParams = {
	id: string;
};

export type ProductRecord = Product;
