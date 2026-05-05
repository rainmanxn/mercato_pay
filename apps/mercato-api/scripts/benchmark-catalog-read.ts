const baseUrl = process.env.BENCHMARK_BASE_URL ?? 'http://127.0.0.1:3000';
const queryPath =
	process.env.BENCHMARK_QUERY_PATH ?? '/api/v1/products?limit=20';
const iterations = Number(process.env.BENCHMARK_ITERATIONS ?? '20');

const missTargetMs = 200;
const hitTargetMs = 50;

async function main(): Promise<void> {
	// Day 4 asks for a smoke benchmark, not a full load lab. This script keeps
	// the command simple and prints the p95 values for both miss and cache-hit
	// paths using the real HTTP endpoint.
	const missLatencies = await runMissPath();
	const hitLatencies = await runHitPath();

	const missP95 = percentile(missLatencies, 95);
	const hitP95 = percentile(hitLatencies, 95);

	console.log(`Catalog read benchmark for ${baseUrl}${queryPath}`);
	console.log(`Iterations per path: ${iterations}`);
	console.log(`Cache miss p95: ${missP95.toFixed(2)}ms (target <= ${missTargetMs}ms)`);
	console.log(`Cache hit p95: ${hitP95.toFixed(2)}ms (target <= ${hitTargetMs}ms)`);

	if (missP95 > missTargetMs || hitP95 > hitTargetMs) {
		process.exitCode = 1;
	}
}

async function runMissPath(): Promise<number[]> {
	const latencies: number[] = [];

	for (let index = 0; index < iterations; index += 1) {
		const startedAt = performance.now();
		const response = await fetch(`${baseUrl}${queryPath}`);

		await assertOk(response, `cache miss iteration ${index + 1}`);
		await response.arrayBuffer();

		latencies.push(performance.now() - startedAt);
	}

	return latencies;
}

async function runHitPath(): Promise<number[]> {
	const primeResponse = await fetch(`${baseUrl}${queryPath}`);

	await assertOk(primeResponse, 'cache-hit priming request');

	const etag = primeResponse.headers.get('etag');

	if (!etag) {
		throw new Error(
			'ETag header is required for the cache-hit benchmark path.',
		);
	}

	await primeResponse.arrayBuffer();

	const latencies: number[] = [];

	for (let index = 0; index < iterations; index += 1) {
		const startedAt = performance.now();
		const response = await fetch(`${baseUrl}${queryPath}`, {
			headers: {
				'If-None-Match': etag,
			},
		});

		if (response.status !== 304) {
			throw new Error(
				`Expected 304 during cache-hit benchmark, received ${response.status}.`,
			);
		}

		await response.arrayBuffer();

		latencies.push(performance.now() - startedAt);
	}

	return latencies;
}

async function assertOk(response: Response, label: string): Promise<void> {
	if (response.status !== 200) {
		throw new Error(`${label} failed with status ${response.status}.`);
	}
}

function percentile(values: number[], percentileValue: number): number {
	if (values.length === 0) {
		throw new Error('Cannot calculate percentile for an empty sample.');
	}

	const sorted = [...values].sort((left, right) => left - right);
	const index = Math.min(
		sorted.length - 1,
		Math.ceil((percentileValue / 100) * sorted.length) - 1,
	);

	return sorted[index];
}

main().catch((error: unknown) => {
	if (error instanceof Error) {
		console.error(error.message);
		process.exit(1);
	}

	console.error('Unknown benchmark failure');
	process.exit(1);
});
