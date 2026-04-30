import { prisma } from '../../db/prisma';
import type { CategoryRecord } from './categories.types';

export async function listCategories(): Promise<CategoryRecord[]> {
	return prisma.category.findMany({
		orderBy: { name: 'asc' },
	});
}
