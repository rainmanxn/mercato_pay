import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { withCatalogFixture } from '../../test/catalog-fixtures';
import { createTestApp } from '../../test/create-test-app';
import { capturePrismaQueries } from '../../test/prisma-query-capture';

const app = createTestApp();

describe('GET /api/v1/products query validation', () => {
	it('rejects limit=0 with a controlled 422 error', async () => {
		const response = await request(app).get('/api/v1/products').query({
			limit: 0,
		});

		expect(response.status).toBe(422);
		expect(response.body.error.code).toBe('VALIDATION_ERROR');
	});

	it('rejects limit=101 instead of silently accepting oversized pages', async () => {
		const response = await request(app).get('/api/v1/products').query({
			limit: 101,
		});

		expect(response.status).toBe(422);
		expect(response.body.error.code).toBe('VALIDATION_ERROR');
	});

	it('rejects unknown filters so the contract stays explicit', async () => {
		const response = await request(app).get('/api/v1/products').query({
			foo: 'bar',
		});

		expect(response.status).toBe(422);
		expect(response.body.error.code).toBe('VALIDATION_ERROR');
	});

	it('rejects minPrice > maxPrice', async () => {
		const response = await request(app).get('/api/v1/products').query({
			minPrice: 2000,
			maxPrice: 1000,
		});

		expect(response.status).toBe(422);
		expect(response.body.error.code).toBe('VALIDATION_ERROR');
	});

	it('rejects unsupported sort keys', async () => {
		const response = await request(app).get('/api/v1/products').query({
			sortBy: 'rating',
		});

		expect(response.status).toBe(422);
		expect(response.body.error.code).toBe('VALIDATION_ERROR');
	});

	it('treats a tampered cursor as a controlled validation error, not a 500', async () => {
		const response = await request(app).get('/api/v1/products').query({
			cursor: 'tampered-cursor',
		});

		expect(response.status).toBe(422);
		expect(response.body.error.code).toBe('VALIDATION_ERROR');
		expect(response.body.error.details.code).toBe('INVALID_CURSOR');
	});
});

describe('GET /api/v1/products happy path', () => {
	it('returns a first page and a distinct second page', async () => {
		await withCatalogFixture(async (fixture) => {
			const firstPage = await request(app).get('/api/v1/products').query({
				search: fixture.prefix,
				limit: 2,
			});

			expect(firstPage.status).toBe(200);
			expect(firstPage.body.data).toHaveLength(2);
			expect(firstPage.body.nextCursor).toEqual(expect.any(String));

			const firstPageIds = firstPage.body.data.map(
				(product: { id: string }) => product.id,
			);

			const secondPage = await request(app).get('/api/v1/products').query({
				search: fixture.prefix,
				limit: 2,
				cursor: firstPage.body.nextCursor,
			});

			expect(secondPage.status).toBe(200);

			const secondPageIds = secondPage.body.data.map(
				(product: { id: string }) => product.id,
			);

			expect(secondPageIds).not.toEqual(expect.arrayContaining(firstPageIds));
		});
	});

	it('applies search filters to the result set', async () => {
		await withCatalogFixture(async (fixture) => {
			const response = await request(app)
				.get('/api/v1/products')
				.query({
					search: `${fixture.prefix} Pepper`,
				});

			expect(response.status).toBe(200);
			expect(response.body.data).toHaveLength(1);
			expect(response.body.data[0].name).toContain('Pepper Bowl');
		});
	});

	it('applies category filters to the result set', async () => {
		await withCatalogFixture(async (fixture) => {
			const response = await request(app).get('/api/v1/products').query({
				search: fixture.prefix,
				category: fixture.categories.desserts.slug,
			});

			expect(response.status).toBe(200);
			expect(response.body.data).toHaveLength(1);
			expect(response.body.data[0].category.slug).toBe(
				fixture.categories.desserts.slug,
			);
		});
	});

	it('applies seller filters to the result set', async () => {
		await withCatalogFixture(async (fixture) => {
			const response = await request(app).get('/api/v1/products').query({
				search: fixture.prefix,
				seller: fixture.sellers.beta.id,
			});

			expect(response.status).toBe(200);
			expect(response.body.data).toHaveLength(2);

			for (const product of response.body.data as Array<{
				seller: { id: string };
			}>) {
				expect(product.seller.id).toBe(fixture.sellers.beta.id);
			}
		});
	});

	it('returns 200 with an empty array when no products match', async () => {
		await withCatalogFixture(async (fixture) => {
			const response = await request(app)
				.get('/api/v1/products')
				.query({
					search: `missing-${fixture.prefix}`,
				});

			expect(response.status).toBe(200);
			expect(response.body.data).toEqual([]);
			expect(response.body.error).toBeNull();
		});
	});
});

describe('GET /api/v1/products pagination stability', () => {
	it('does not duplicate page 1 records on page 2 after a new insert appears above the cursor', async () => {
		await withCatalogFixture(async (fixture) => {
			const firstPage = await request(app).get('/api/v1/products').query({
				search: fixture.prefix,
				limit: 2,
			});

			expect(firstPage.status).toBe(200);
			expect(firstPage.body.nextCursor).toEqual(expect.any(String));

			const firstPageIds = firstPage.body.data.map(
				(product: { id: string }) => product.id,
			);

			await fixture.addProduct({
				sellerId: fixture.sellers.alpha.id,
				categoryId: fixture.categories.drinks.id,
				slug: `${fixture.prefix}-new-top-item`,
				name: `${fixture.prefix} New Top Item`,
				priceCents: 3000,
				stock: 7,
				createdAt: new Date('2026-01-01T10:00:07.000Z'),
			});

			const secondPage = await request(app).get('/api/v1/products').query({
				search: fixture.prefix,
				limit: 2,
				cursor: firstPage.body.nextCursor,
			});

			expect(secondPage.status).toBe(200);

			const secondPageIds = secondPage.body.data.map(
				(product: { id: string }) => product.id,
			);

			expect(secondPageIds).not.toEqual(expect.arrayContaining(firstPageIds));
		});
	});
});

describe('GET /api/v1/products query-count guard', () => {
	it('keeps a fixed SQL footprint instead of growing query count with page size', async () => {
		await withCatalogFixture(async (fixture) => {
			const smallPageCapture = await capturePrismaQueries(() =>
				request(app).get('/api/v1/products').query({
					search: fixture.prefix,
					limit: 1,
				}),
			);

			const largePageCapture = await capturePrismaQueries(() =>
				request(app).get('/api/v1/products').query({
					search: fixture.prefix,
					limit: 5,
				}),
			);

			expect(smallPageCapture.result.status).toBe(200);
			expect(largePageCapture.result.status).toBe(200);

			// The current Prisma strategy issues a fixed-width plan:
			// count + products + categories + sellers. That is acceptable here as
			// long as it does not fan out with the number of rows on the page.
			expect(smallPageCapture.count).toBeLessThanOrEqual(4);
			expect(largePageCapture.count).toBeLessThanOrEqual(4);
			expect(largePageCapture.count).toBe(smallPageCapture.count);
			expect(
				largePageCapture.queries.every((query) => query.startsWith('SELECT')),
			).toBe(true);
		});
	});
});
