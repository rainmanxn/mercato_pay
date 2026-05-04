import type { Response } from 'express';

const CATALOG_CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=300';

export function setCatalogCacheHeaders(res: Response): void {
	res.setHeader('Cache-Control', CATALOG_CACHE_CONTROL);
}
