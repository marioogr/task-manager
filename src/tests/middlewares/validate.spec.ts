import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate';

describe('Validation Middlewares', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });

    req = {
      body: {},
      params: {},
      query: {},
    };
    res = {
      status: mockStatus,
      json: mockJson,
    };
    next = jest.fn();
  });

  describe('validateBody', () => {
    it('should pass validation with valid body data', () => {
      const schema = z.object({
        name: z.string(),
        age: z.number(),
      });
      const payload = { name: 'Alice', age: 30 };
      req.body = payload;

      const middleware = validateBody(schema);
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledWith();
      expect(req.body).toEqual(payload);
      expect(mockStatus).not.toHaveBeenCalled();
    });

    it('should return 400 error with invalid body data', () => {
      const schema = z.object({
        name: z.string(),
        age: z.number(),
      });
      req.body = { name: 'Bob', age: 'not a number' };

      const middleware = validateBody(schema);
      middleware(req as Request, res as Response, next);

      expect(next).not.toHaveBeenCalled();
      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'VALIDATION_ERROR',
        message: 'Datos de entrada inválidos',
        details: expect.any(Array),
      });
    });

    it('should handle missing required fields', () => {
      const schema = z.object({
        title: z.string().min(1, 'El título es requerido'),
        description: z.string().optional(),
      });
      req.body = {};

      const middleware = validateBody(schema);
      middleware(req as Request, res as Response, next);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'VALIDATION_ERROR',
        message: 'Datos de entrada inválidos',
        details: expect.arrayContaining([
          expect.objectContaining({
            field: 'title',
            message: 'Invalid input: expected string, received undefined',
          }),
        ]),
      });
    });
  });

  describe('validateParams', () => {
    it('should pass validation with valid params', () => {
      const schema = z.object({
        id: z.string().transform(Number),
      });
      req.params = { id: '123' };

      const middleware = validateParams(schema);
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(req.params).toEqual({ id: 123 });
    });

    it('should return 400 error with invalid params', () => {
      const schema = z.object({
        id: z.string().regex(/^\d+$/, 'El ID debe ser un número válido'),
      });
      req.params = { id: 'abc' };

      const middleware = validateParams(schema);
      middleware(req as Request, res as Response, next);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'VALIDATION_ERROR',
        message: 'Parámetros de URL inválidos',
        details: expect.any(Array),
      });
    });
  });

  describe('validateQuery', () => {
    it('should pass validation with valid query params', () => {
      const schema = z.object({
        page: z.string().transform(Number).default(1),
        limit: z.string().transform(Number).default(10),
      });
      req.query = { page: '2', limit: '20' };

      const middleware = validateQuery(schema);
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(req.query).toEqual({ page: 2, limit: 20 });
    });

    it('should return 400 error with invalid query params', () => {
      const schema = z.object({
        page: z.string().regex(/^\d+$/, 'La página debe ser un número válido'),
      });
      req.query = { page: 'invalid' };

      const middleware = validateQuery(schema);
      middleware(req as Request, res as Response, next);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'VALIDATION_ERROR',
        message: 'Parámetros de consulta inválidos',
        details: expect.any(Array),
      });
    });
  });
});
