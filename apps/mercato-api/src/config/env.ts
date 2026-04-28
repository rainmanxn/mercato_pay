import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535),

  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const errors = parsedEnv.error.flatten().fieldErrors;

  throw new Error(
    `Invalid environment variables: ${JSON.stringify(errors, null, 2)}`,
  );
}

export const env = parsedEnv.data;

export type Env = typeof env;