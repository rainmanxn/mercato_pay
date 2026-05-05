import { prisma } from '../db/prisma';

export async function teardown(): Promise<void> {
	// Vitest keeps the Node process alive while the Prisma connection is open.
	await prisma.$disconnect();
}
