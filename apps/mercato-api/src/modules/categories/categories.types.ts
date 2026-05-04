import type { Prisma } from '@prisma/client';
import type { categoryPublicSelect } from './categories.select';

export type PublicCategoryRecord = Prisma.CategoryGetPayload<{
	select: typeof categoryPublicSelect;
}>;
