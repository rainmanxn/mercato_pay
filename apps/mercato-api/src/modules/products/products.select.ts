import type { Prisma } from '@prisma/client';

export const productPublicSelect = {
	id: true,
	slug: true,
	name: true,
	description: true,
	priceCents: true,
	currency: true,
	stock: true,
	createdAt: true,
	updatedAt: true,
	category: {
		select: {
			id: true,
			slug: true,
			name: true,
		},
	},
	seller: {
		select: {
			id: true,
			name: true,
		},
	},
} satisfies Prisma.ProductSelect;

export type ProductListItem = Prisma.ProductGetPayload<{
	select: typeof productPublicSelect;
}>;
