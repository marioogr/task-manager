import { ZodSchema, ZodError, ZodIssue } from 'zod';
import { Request, Response, NextFunction } from 'express';

// Función helper para extraer errores de Zod
const formatZodError = (error: ZodError) => {
  const issues = (error as any).issues || (error as any).errors || [];
  return issues.map((err: ZodIssue) => ({
    field: err.path.join('.'),
    message: err.message,
    code: err.code,
  }));
};

// Middleware para validar el body de la request
export const validateBody =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Datos de entrada inválidos',
          details: formatZodError(error),
        });
      }
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Error interno del servidor',
      });
    }
  };

// Middleware para validar parámetros de la URL
export const validateParams =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req.params);
      req.params = parsed as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Parámetros de URL inválidos',
          details: formatZodError(error),
        });
      }
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Error interno del servidor',
      });
    }
  };

// Middleware para validar query parameters
export const validateQuery =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req.query);
      req.query = parsed as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Parámetros de consulta inválidos',
          details: formatZodError(error),
        });
      }
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Error interno del servidor',
      });
    }
  };

export const validate = validateBody;
