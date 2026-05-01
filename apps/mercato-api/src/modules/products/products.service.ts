import type { Prisma } from '@prisma/client';

import { NotFoundError } from '../../common/errors';
import { prisma } from '../../db/prisma';
import { decodeCatalogCursor, encodeCatalogCursor } from './products.cursor';
import type {
	ProductListQuery,
	ProductRecord,
	ProductsListResponse,
	PublicProductRecord,
} from './products.types';

type ProductListItem = Prisma.ProductGetPayload<{
	select: typeof productPublicSelect;
}>;

function buildNextCursor(
	product: ProductListItem,
	query: ProductListQuery,
): string {
	const primaryValue =
		query.sortBy === 'price'
			? product.priceCents
			: query.sortBy === 'name'
				? product.name
				: product.createdAt.toISOString();

	return encodeCatalogCursor({
		sortBy: query.sortBy,
		order: query.order,
		primaryValue,
		createdAt: product.createdAt.toISOString(),
		id: product.id,
	});
}

function buildProductsWhere(
	query: ProductListQuery,
	cursorPayload: any,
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

	if (cursorPayload) {
		and.push({
			OR: [
				{ createdAt: { lt: new Date(cursorPayload.createdAt) } },
				{
					AND: [
						{ createdAt: new Date(cursorPayload.createdAt) },
						{ id: { lt: cursorPayload.id } },
					],
				},
			],
		});
	}

	return and.length > 0 ? { AND: and } : {};
}

function buildProductsOrderBy(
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

const productPublicSelect = {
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

export async function listProducts(
	query: ProductListQuery,
): Promise<ProductsListResponse> {
	const cursorPayload = query.cursor ? decodeCatalogCursor(query.cursor) : null;
	const where = buildProductsWhere(query, cursorPayload);
	const total =
		query.cursor === undefined
			? await prisma.product.count({ where })
			: undefined;
	const orderBy = buildProductsOrderBy(query);

	const rows = await prisma.product.findMany({
		where,
		orderBy,
		take: query.limit + 1,
		select: productPublicSelect,
	});

	const hasNextPage = rows.length > query.limit;
	const pageRows = hasNextPage ? rows.slice(0, query.limit) : rows;
	const lastItem = pageRows.at(-1);

	const data: PublicProductRecord[] = pageRows.map((product) => ({
		...product,
		createdAt: product.createdAt.toISOString(),
		updatedAt: product.updatedAt.toISOString(),
	}));

	return {
		data,
		nextCursor:
			hasNextPage && lastItem ? buildNextCursor(lastItem, query) : undefined,
		...(total ? { total } : {}),
	};
}

export async function getProductById(id: string): Promise<ProductRecord> {
	const product = await prisma.product.findUnique({
		where: { id },
	});

	if (!product) {
		throw new NotFoundError('Product not found');
	}

	return product;
}
