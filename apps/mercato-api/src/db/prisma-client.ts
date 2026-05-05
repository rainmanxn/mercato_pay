import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

export function createPrismaClient(databaseUrl: string): PrismaClient {
	const adapter = new PrismaPg({ connectionString: databaseUrl });

	return new PrismaClient({
		adapter,
		// Query events are enabled only for tests so task_6 can enforce a cheap
		// regression guard against accidental N+1 behavior.
		log:
			process.env.NODE_ENV === 'test'
				? [{ emit: 'event', level: 'query' }]
				: undefined,
	});
}
