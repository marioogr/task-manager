import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middlewares/errorHandler';
import swaggerUi from 'swagger-ui-express';
import { swagerSpec } from './docs/openapi';

import TastRouter from './modules/task/task.routes';
import { validate } from './middlewares/validate';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    }),
  );
  app.use(express.json());

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swagerSpec));

  app.get('/health', (req, res) => {
    res.status(200).send('OK');
  });

  app.use('/task', TastRouter);
  app.use(validate);

  app.use(errorHandler);
  return app;
}
