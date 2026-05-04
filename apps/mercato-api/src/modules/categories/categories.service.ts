import { prisma } from '../../db/prisma';
import { categoryPublicSelect } from './categories.select';
import type { PublicCategoryRecord } from './categories.types';

export async function listCategories(): Promise<PublicCategoryRecord[]> {
	return prisma.category.findMany({
		orderBy: [{ name: 'asc' }, { id: 'asc' }],
		select: categoryPublicSelect,
	});
}
