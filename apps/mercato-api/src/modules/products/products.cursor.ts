import { ValidationError } from '../../common/errors';
import { catalogCursorPayloadSchema } from './products.schemas';
import type { CatalogCursorPayload } from './products.types';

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
