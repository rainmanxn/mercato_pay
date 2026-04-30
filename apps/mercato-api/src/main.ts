import { createServer } from 'node:http';
import process from 'node:process';

import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { prisma } from './db/prisma';
import { markServiceNotReady } from './runtime/readiness';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const app = createApp();
const server = createServer(app);

let isShuttingDown = false;

server.listen(env.PORT, () => {
	logger.info(
		{
			port: env.PORT,
			nodeEnv: env.NODE_ENV,
		},
		'Mercato API started',
	);
});

async function cleanupDependencies(): Promise<void> {
	await prisma.$disconnect();
	// Day 1 stub.
	// Later this is where we will close:
	// - Prisma connection
	// - Redis connection
	// - BullMQ workers/queues
	// - OpenTelemetry exporter
}

function closeHttpServer(): Promise<void> {
	return new Promise((resolve, reject) => {
		server.close((error?: Error) => {
			if (error) {
				reject(error);
				return;
			}

			resolve();
		});
	});
}

async function gracefulShutdown(signal: NodeJS.Signals): Promise<void> {
	if (isShuttingDown) {
		logger.warn({ signal }, 'Shutdown already in progress');
		return;
	}

	isShuttingDown = true;

	logger.info({ signal }, 'Shutdown started');

	markServiceNotReady();

	const forceExitTimer = setTimeout(() => {
		logger.error(
			{
				signal,
				timeoutMs: SHUTDOWN_TIMEOUT_MS,
			},
			'Force shutdown timeout reached',
		);

		process.exit(1);
	}, SHUTDOWN_TIMEOUT_MS);

	forceExitTimer.unref();

	try {
		await closeHttpServer();
		logger.info('HTTP server closed');

		await cleanupDependencies();

		logger.info({ signal }, 'Graceful shutdown completed');

		process.exitCode = 0;
	} catch (error) {
		logger.error(
			{
				signal,
				error,
			},
			'Graceful shutdown failed',
		);

		process.exitCode = 1;
	} finally {
		clearTimeout(forceExitTimer);
	}
}

process.once('SIGTERM', (signal) => {
	void gracefulShutdown(signal);
});

process.once('SIGINT', (signal) => {
	void gracefulShutdown(signal);
});
