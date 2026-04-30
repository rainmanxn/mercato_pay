import { env } from '../config/env';
import { createPrismaClient } from './prisma-client';

export const prisma = createPrismaClient(env.DATABASE_URL);
