import express, { type Express, type Request, type Response } from 'express';

import { requestLogger } from './middleware/requestLogger';

export function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.use(requestLogger);

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      uptime: process.uptime(),
    });
  });

  return app;
}