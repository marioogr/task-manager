import 'dotenv/config';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  port: process.env.PORT ? Number(process.env.PORT) : 3000,
};
