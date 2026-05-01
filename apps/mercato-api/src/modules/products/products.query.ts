import type { Prisma } from '@prisma/client';

import { ValidationError } from '../../common/errors';
import type {
	CatalogCursorPayload,
	ProductListQuery,
	SortOrder,
} from './products.types';

export function buildProductsWhere(
	query: ProductListQuery,
	cursorPayload: CatalogCursorPayload | null,
): Prisma.ProductWhereInput {
	const and: Prisma.ProductWhereInput[] = [];

	if (query.category) {
		and.push({
			category: {
				slug: query.category,
			},
		});
	}

	if (query.seller) {
		and.push({ sellerId: query.seller });
	}

	if (query.minPrice !== undefined || query.maxPrice !== undefined) {
		and.push({
			priceCents: {
				...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
				...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
			},
		});
	}

	if (query.search) {
		and.push({
			OR: [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ description: { contains: query.search, mode: 'insensitive' } },
			],
		});
	}

	const cursorWhere = buildCursorWhere(query, cursorPayload);

	if (cursorWhere) {
		and.push(cursorWhere);
	}

	return and.length > 0 ? { AND: and } : {};
}

export function buildProductsOrderBy(
	query: ProductListQuery,
): Prisma.ProductOrderByWithRelationInput[] {
	const direction = query.order;

	if (query.sortBy === 'price') {
		return [
			{ priceCents: direction },
			{ createdAt: direction },
			{ id: direction },
		];
	}

	if (query.sortBy === 'name') {
		return [{ name: direction }, { createdAt: direction }, { id: direction }];
	}

	return [{ createdAt: direction }, { id: direction }];
}

function buildCursorWhere(
	query: ProductListQuery,
	cursorPayload: CatalogCursorPayload | null,
): Prisma.ProductWhereInput | null {
	if (!cursorPayload) {
		return null;
	}

	if (query.sortBy === 'price') {
		return buildPriceCursorWhere(query.order, cursorPayload);
	}

	if (query.sortBy === 'name') {
		return buildNameCursorWhere(query.order, cursorPayload);
	}

	return buildCreatedAtCursorWhere(query.order, cursorPayload);
}

function buildCreatedAtCursorWhere(
	order: SortOrder,
	cursorPayload: CatalogCursorPayload,
): Prisma.ProductWhereInput {
	const cursorCreatedAt = new Date(cursorPayload.createdAt);

	if (order === 'asc') {
		return {
			OR: [
				{ createdAt: { gt: cursorCreatedAt } },
				{
					AND: [
						{ createdAt: cursorCreatedAt },
						{ id: { gt: cursorPayload.id } },
					],
				},
			],
		};
	}

	return {
		OR: [
			{ createdAt: { lt: cursorCreatedAt } },
			{
				AND: [{ createdAt: cursorCreatedAt }, { id: { lt: cursorPayload.id } }],
			},
		],
	};
}

function buildPriceCursorWhere(
	order: SortOrder,
	cursorPayload: CatalogCursorPayload,
): Prisma.ProductWhereInput {
	const cursorPrice = getCursorNumberValue(cursorPayload);
	const cursorCreatedAt = new Date(cursorPayload.createdAt);

	if (order === 'asc') {
		return {
			OR: [
				{ priceCents: { gt: cursorPrice } },
				{
					AND: [
						{ priceCents: cursorPrice },
						{ createdAt: { gt: cursorCreatedAt } },
					],
				},
				{
					AND: [
						{ priceCents: cursorPrice },
						{ createdAt: cursorCreatedAt },
						{ id: { gt: cursorPayload.id } },
					],
				},
			],
		};
	}

	return {
		OR: [
			{ priceCents: { lt: cursorPrice } },
			{
				AND: [
					{ priceCents: cursorPrice },
					{ createdAt: { lt: cursorCreatedAt } },
				],
			},
			{
				AND: [
					{ priceCents: cursorPrice },
					{ createdAt: cursorCreatedAt },
					{ id: { lt: cursorPayload.id } },
				],
			},
		],
	};
}

function buildNameCursorWhere(
	order: SortOrder,
	cursorPayload: CatalogCursorPayload,
): Prisma.ProductWhereInput {
	const cursorName = getCursorStringValue(cursorPayload);
	const cursorCreatedAt = new Date(cursorPayload.createdAt);

	if (order === 'asc') {
		return {
			OR: [
				{ name: { gt: cursorName } },
				{
					AND: [{ name: cursorName }, { createdAt: { gt: cursorCreatedAt } }],
				},
				{
					AND: [
						{ name: cursorName },
						{ createdAt: cursorCreatedAt },
						{ id: { gt: cursorPayload.id } },
					],
				},
			],
		};
	}

	return {
		OR: [
			{ name: { lt: cursorName } },
			{
				AND: [{ name: cursorName }, { createdAt: { lt: cursorCreatedAt } }],
			},
			{
				AND: [
					{ name: cursorName },
					{ createdAt: cursorCreatedAt },
					{ id: { lt: cursorPayload.id } },
				],
			},
		],
	};
}

function getCursorNumberValue(cursorPayload: CatalogCursorPayload): number {
	if (typeof cursorPayload.primaryValue !== 'number') {
		throw new ValidationError('Cursor is invalid', {
			code: 'INVALID_CURSOR',
		});
	}

	return cursorPayload.primaryValue;
}

function getCursorStringValue(cursorPayload: CatalogCursorPayload): string {
	if (typeof cursorPayload.primaryValue !== 'string') {
		throw new ValidationError('Cursor is invalid', {
			code: 'INVALID_CURSOR',
		});
	}

	return cursorPayload.primaryValue;
}
