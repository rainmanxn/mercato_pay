import { defineConfig } from 'vitest/config';

export default defineConfig({
	// Vitest 3.x supports `globalSetup`, and the setup file may export a named
	// `teardown` hook. There is no `globalTeardown` option in this version.
	globalSetup: ['./src/test/global-teardown.ts'],
	test: {
		// Local Architecture Enhancement:
		// Day 4 asks for integration evidence, but the repo did not have a test
		// harness yet. This is the minimal node-only setup for that gap.
		environment: 'node',
		fileParallelism: false,
		include: ['src/**/*.test.ts'],
		setupFiles: ['./src/test/setup.ts'],
	},
});
