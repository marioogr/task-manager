import { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../shared/errors';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: err.errors,
    });
  }
  if (err instanceof NotFoundError) {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: err.message,
    });
  }
  return res.status(statusCode).json({
    status: 'error',
    statusCode,
    message,
  });
}
