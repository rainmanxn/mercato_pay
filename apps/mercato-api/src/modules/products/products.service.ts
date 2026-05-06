import type { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../../common/errors';
import { buildNextCursor, parseCatalogCursor } from './products.cursor';
import { mapProductToPublicRecord } from './products.mapper';
import { buildProductsOrderBy, buildProductsWhere } from './products.query';
import { productPublicSelect } from './products.select';
import type {
	ProductListQuery,
	ProductsListResponse,
	PublicProductRecord,
} from './products.types';

export class ProductsService {
	constructor(private readonly db: PrismaClient) {}

	async listProducts(query: ProductListQuery): Promise<ProductsListResponse> {
		const cursorPayload = parseCatalogCursor(query);
		const where = buildProductsWhere(query, cursorPayload);
		const total =
			query.cursor === undefined
				? await this.db.product.count({ where })
				: undefined;
		const orderBy = buildProductsOrderBy(query);

		const rows = await this.db.product.findMany({
			where,
			orderBy,
			take: query.limit + 1,
			select: productPublicSelect,
		});

		const hasNextPage = rows.length > query.limit;
		const pageRows = hasNextPage ? rows.slice(0, query.limit) : rows;
		const lastItem = pageRows.at(-1);

		return {
			data: pageRows.map(mapProductToPublicRecord),
			nextCursor:
				hasNextPage && lastItem ? buildNextCursor(lastItem, query) : undefined,
			...(total !== undefined ? { total } : {}),
		};
	}

	async getProductById(id: string): Promise<PublicProductRecord> {
		const product = await this.db.product.findUnique({
			where: { id },
			select: productPublicSelect,
		});

		if (!product) {
			throw new NotFoundError('Product not found');
		}

		return mapProductToPublicRecord(product);
	}
}
