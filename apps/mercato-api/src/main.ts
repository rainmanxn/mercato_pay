import { createServer } from 'node:http';
import process from 'node:process';

import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';

const app = createApp();
const server = createServer(app);

server.listen(env.PORT, () => {
  logger.info(
    {
      port: env.PORT,
      nodeEnv: env.NODE_ENV,
    },
    'Mercato API started',
  );
});

function shutdown(signal: NodeJS.Signals): void {
  logger.info({ signal }, 'Shutdown signal received');

  server.close((error?: Error) => {
    if (error) {
      logger.error({ error }, 'Error during HTTP server shutdown');
      process.exitCode = 1;
      return;
    }

    logger.info('HTTP server closed');
    process.exitCode = 0;
  });

  const forceShutdownTimer = setTimeout(() => {
    logger.error('Force shutdown after timeout');
    process.exit(1);
  }, 10_000);

  forceShutdownTimer.unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);