import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createTestApp } from './create-test-app';

const app = createTestApp();

describe('Health test harness smoke check', () => {
	it('returns 200 from GET /health', async () => {
		// This is the first proof that Vitest + Supertest can hit the real app.
		const response = await request(app).get('/health');

		expect(response.status).toBe(200);
		expect(response.body.status).toBe('ok');
	});
});
