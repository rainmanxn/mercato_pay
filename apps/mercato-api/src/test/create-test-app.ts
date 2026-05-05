import type { Express } from 'express';

import { createApp } from '../app';

export function createTestApp(): Express {
	// Tests exercise the same middleware stack as production routes.
	return createApp();
}
