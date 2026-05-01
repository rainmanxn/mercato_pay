import { ValidationError } from '../../common/errors';
import { catalogCursorPayloadSchema } from './products.schemas';
import type { ProductListItem } from './products.select';
import type { CatalogCursorPayload, ProductListQuery } from './products.types';

export function encodeCatalogCursor(payload: CatalogCursorPayload): string {
	return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeCatalogCursor(value: string): CatalogCursorPayload {
	try {
		const raw = Buffer.from(value, 'base64url').toString('utf8');
		return catalogCursorPayloadSchema.parse(JSON.parse(raw));
	} catch {
		throw new ValidationError('Cursor is invalid', {
			code: 'INVALID_CURSOR',
		});
	}
}

export function parseCatalogCursor(
	query: ProductListQuery,
): CatalogCursorPayload | null {
	if (!query.cursor) {
		return null;
	}

	const payload = decodeCatalogCursor(query.cursor);

	if (payload.sortBy !== query.sortBy || payload.order !== query.order) {
		throw new ValidationError('Cursor does not match requested sorting', {
			code: 'CURSOR_SORT_MISMATCH',
		});
	}

	return payload;
}

export function buildNextCursor(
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
