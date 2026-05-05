import 'dotenv/config';
import { afterEach, vi } from 'vitest';

// Tests import the real Express app, so env defaults must exist before any
// application modules read `config/env.ts`.
process.env.NODE_ENV ??= 'test';
process.env.PORT ??= '3100';
process.env.LOG_LEVEL ??= 'fatal';

if (!process.env.DATABASE_URL) {
	throw new Error(
		'DATABASE_URL must be set before running integration tests for mercato-api.',
	);
}

afterEach(() => {
	// Integration tests attach spies in a few places. Resetting them here keeps
	// one test from leaking implementation details into the next one.
	vi.restoreAllMocks();
});
