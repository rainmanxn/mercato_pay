import type { ProductListItem } from './products.select';
import type { PublicProductRecord } from './products.types';

export function mapProductToPublicRecord(
	product: ProductListItem,
): PublicProductRecord {
	return {
		...product,
		createdAt: product.createdAt.toISOString(),
		updatedAt: product.updatedAt.toISOString(),
	};
}
