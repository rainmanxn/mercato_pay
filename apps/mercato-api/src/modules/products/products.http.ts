import { createHash } from 'node:crypto';

import type { ProductListQuery, PublicProductRecord } from './products.types';

type ProductEtagInput = Pick<PublicProductRecord, 'id' | 'updatedAt'>;

type ProductsListEtagInput = {
	query: ProductListQuery;
	data: PublicProductRecord[];
	nextCursor?: string;
};

export function buildProductEtag(product: ProductEtagInput): string {
	const updatedAt = new Date(product.updatedAt).toISOString();

	return `W/"product-${product.id}-${updatedAt}"`;
}

export function buildProductsListEtag(input: ProductsListEtagInput): string {
	const queryFingerprint = createHash('sha1')
		.update(serializeQuery(input.query))
		.digest('hex')
		.slice(0, 12);

	const newestUpdatedAt = input.data.reduce<string>((latest, item) => {
		const value = new Date(item.updatedAt).toISOString();
		return value > latest ? value : latest;
	}, 'empty');

	const lastItem = input.data.at(-1);
	const pageBoundary = lastItem
		? `${lastItem.id}:${new Date(lastItem.updatedAt).toISOString()}`
		: 'empty';

	return `W/"products:${queryFingerprint}:${newestUpdatedAt}:${pageBoundary}:${input.nextCursor ?? 'null'}"`;
}

export function isEtagMatch(
	requestHeader: string | string[] | undefined,
	currentEtag: string,
): boolean {
	if (requestHeader === undefined) {
		return false;
	}

	const rawValue = Array.isArray(requestHeader)
		? requestHeader.join(',')
		: requestHeader;

	if (rawValue.trim() === '*') {
		return true;
	}

	return rawValue
		.split(',')
		.map((value) => value.trim())
		.includes(currentEtag);
}

function serializeQuery(query: ProductListQuery): string {
	return Object.entries(query)
		.filter(([, value]) => value !== undefined)
		.sort(([left], [right]) => left.localeCompare(right))
		.map(([key, value]) => `${key}:${String(value)}`)
		.join('|');
}
