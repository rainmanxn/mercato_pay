import { type Request, type Response, Router } from 'express';
import { getServiceReadiness } from '../runtime/readiness';

export const healthRouter = Router();

type DependencyStatus = 'ok' | 'failed';

type DependencyCheck = {
	status: DependencyStatus;
	durationMs: number;
	error?: string;
};

type ReadyResponse = {
	status: 'ready' | 'not_ready';
	checks: {
		db: DependencyCheck;
		redis: DependencyCheck;
	};
};

const READY_CHECK_TIMEOUT_MS = 2_000;

healthRouter.get('/health', (_req: Request, res: Response) => {
	res.status(200).json({
		status: 'ok',
		uptime: process.uptime(),
	});
});

healthRouter.get('/ready', async (_req: Request, res: Response) => {
	const [dbResult, redisResult] = await Promise.allSettled([
		runCheckWithTimeout('db', checkDb),
		runCheckWithTimeout('redis', checkRedis),
	]);

	const checks = {
		db: normalizeCheckResult(dbResult),
		redis: normalizeCheckResult(redisResult),
	};

	const isReady =
		getServiceReadiness() &&
		checks.db.status === 'ok' &&
		checks.redis.status === 'ok';

	const response: ReadyResponse = {
		status: isReady ? 'ready' : 'not_ready',
		checks,
	};

	res.status(isReady ? 200 : 503).json(response);
});

async function checkDb(): Promise<void> {
	// Day 1 stub only.
	// Later this will become a real PostgreSQL ping.
	await delay(20);
}

async function checkRedis(): Promise<void> {
	// Day 1 stub only.
	// Later this will become a real Redis ping.
	await delay(20);
}

async function runCheckWithTimeout(
	name: string,
	check: () => Promise<void>,
): Promise<DependencyCheck> {
	const startedAt = Date.now();

	await Promise.race([check(), timeoutAfter(READY_CHECK_TIMEOUT_MS, name)]);

	return {
		status: 'ok',
		durationMs: Date.now() - startedAt,
	};
}

function normalizeCheckResult(
	result: PromiseSettledResult<DependencyCheck>,
): DependencyCheck {
	if (result.status === 'fulfilled') {
		return result.value;
	}

	return {
		status: 'failed',
		durationMs: READY_CHECK_TIMEOUT_MS,
		error:
			result.reason instanceof Error
				? result.reason.message
				: 'Unknown readiness check error',
	};
}

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

function timeoutAfter(ms: number, name: string): Promise<never> {
	return new Promise((_, reject) => {
		setTimeout(() => {
			reject(new Error(`${name} readiness check timed out after ${ms}ms`));
		}, ms);
	});
}
