import type { Product } from '@prisma/client';
import type z from 'zod';
import type {
	productByIdParamsSchema,
	productListQuerySchema,
} from './products.schemas';

export type ProductByIdParams = z.infer<typeof productByIdParamsSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

export type ProductRecord = Product;
