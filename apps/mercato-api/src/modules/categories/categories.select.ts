import type { Prisma } from '@prisma/client';

export const categoryPublicSelect = {
	id: true,
	slug: true,
	name: true,
} satisfies Prisma.CategorySelect;
