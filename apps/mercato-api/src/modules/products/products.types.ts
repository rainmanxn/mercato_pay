import type { Product } from '@prisma/client';
import type z from 'zod';
import type {
	catalogCursorPayloadSchema,
	productByIdParamsSchema,
	productListQuerySchema,
} from './products.schemas';
import type { ProductListItem } from './products.select';

export type ProductByIdParams = z.infer<typeof productByIdParamsSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type ProductRecord = Product;
export type ProductSortBy = 'name' | 'price' | 'createdAt';
export type SortOrder = 'asc' | 'desc';
export type CatalogCursorPayload = z.infer<typeof catalogCursorPayloadSchema>;

export type PublicProductRecord = Omit<
	ProductListItem,
	'createdAt' | 'updatedAt'
> & {
	createdAt: string;
	updatedAt: string;
};

export type ProductsListResponse = {
	data: PublicProductRecord[];
	nextCursor?: string;
	total?: number;
};
