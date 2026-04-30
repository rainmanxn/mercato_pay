import { z } from 'zod';

export const productSortBySchema = z.enum(['name', 'price', 'createdAt']);
export const sortOrderSchema = z.enum(['asc', 'desc']);

export const productListQuerySchema = z
	.object({
		limit: z.coerce.number().int().min(1).max(100).optional().default(20),
		cursor: z.string().min(1).optional(),
		category: z.string().trim().min(1).optional(),
		seller: z.string().trim().min(1).optional(),
		minPrice: z.coerce.number().int().min(0).optional(),
		maxPrice: z.coerce.number().int().min(0).optional(),
		sortBy: productSortBySchema.optional().default('createdAt'),
		order: sortOrderSchema.optional().default('desc'),
		search: z.string().trim().min(1).max(120).optional(),
	})
	.strict()
	.superRefine((value, ctx) => {
		if (
			value.minPrice !== undefined &&
			value.maxPrice !== undefined &&
			value.minPrice > value.maxPrice
		) {
			ctx.addIssue({
				code: 'custom',
				path: ['minPrice'],
				message: 'minPrice must be less than or equal to maxPrice',
			});
		}
	});

export const productByIdParamsSchema = z.object({
	id: z.string().trim().min(1),
});

export const catalogCursorPayloadSchema = z.object({
	sortBy: productSortBySchema,
	order: sortOrderSchema,
	primaryValue: z.union([z.string(), z.number()]),
	createdAt: z.string().datetime(),
	id: z.string().min(1),
});
