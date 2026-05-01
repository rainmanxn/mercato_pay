import type { Product } from '@prisma/client';
import type z from 'zod';
import type {
	catalogCursorPayloadSchema,
	productByIdParamsSchema,
	productListQuerySchema,
} from './products.schemas';

export type ProductByIdParams = z.infer<typeof productByIdParamsSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type ProductRecord = Product;
export type ProductSortBy = 'name' | 'price' | 'createdAt';
export type SortOrder = 'asc' | 'desc';
export type CatalogCursorPayload = z.infer<typeof catalogCursorPayloadSchema>;

export type PublicProductRecord = {
	id: string;
	slug: string;
	name: string;
	description: string | null;
	priceCents: number;
	currency: string;
	stock: number;
	createdAt: string;
	updatedAt: string;
	category: {
		id: string;
		slug: string;
		name: string;
	};
	seller: {
		id: string;
		name: string;
	};
};

export type ProductsListResponse = {
	data: PublicProductRecord[];
	nextCursor?: string;
	total?: number;
};
