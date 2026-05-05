import type { Prisma } from '@prisma/client';

import { prisma } from '../db/prisma';

type QueryCapture = {
	queries: string[];
};

let activeCapture: QueryCapture | null = null;
let listenerAttached = false;

type PrismaWithQueryEvents = typeof prisma & {
	$on: (eventType: 'query', callback: (event: Prisma.QueryEvent) => void) => void;
};

const prismaWithQueryEvents = prisma as PrismaWithQueryEvents;

function ensureListenerAttached(): void {
	if (listenerAttached) {
		return;
	}

	// This listener stays attached for the test process lifetime and writes only
	// into the currently active capture buffer.
	prismaWithQueryEvents.$on('query', (event: Prisma.QueryEvent) => {
		activeCapture?.queries.push(event.query);
	});

	listenerAttached = true;
}

export async function capturePrismaQueries<T>(
	run: () => Promise<T>,
): Promise<{
	result: T;
	queries: string[];
	count: number;
}> {
	ensureListenerAttached();

	const previousCapture = activeCapture;
	const nextCapture: QueryCapture = { queries: [] };

	activeCapture = nextCapture;

	try {
		const result = await run();

		return {
			result,
			queries: [...nextCapture.queries],
			count: nextCapture.queries.length,
		};
	} finally {
		activeCapture = previousCapture;
	}
}
