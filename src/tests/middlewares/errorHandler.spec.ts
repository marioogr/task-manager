import { Request, Response, NextFunction } from 'express';
import { errorHandler } from '../../middlewares/errorHandler';
import { NotFoundError } from '../../shared/errors';

describe('errorHandler middleware', () => {
  let req: Request;
  let res: Response;
  let next: NextFunction;
  const statusMock = jest.fn();
  const jsonMock = jest.fn();

  beforeEach(() => {
    req = {} as Request;
    statusMock.mockClear();
    jsonMock.mockClear();
    statusMock.mockReturnValue({ json: jsonMock } as unknown as Response);
    res = { status: statusMock } as unknown as Response;
    next = jest.fn();
  });

  it('handles ZodError', () => {
    const fakeZodError = { name: 'ZodError', errors: [{ path: ['field'], message: 'Invalid' }] };
    errorHandler(fakeZodError, req as Request, res, next);
    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({
      error: 'VALIDATION_ERROR',
      message: fakeZodError.errors,
    });
  });

  it('handles NotFoundError', () => {
    const notFound = new NotFoundError('User not found');
    errorHandler(notFound, req as Request, res, next);
    expect(statusMock).toHaveBeenCalledWith(404);
    expect(jsonMock).toHaveBeenCalledWith({
      error: 'NOT_FOUND',
      message: 'User not found',
    });
  });

  it('handles generic error with custom statusCode', () => {
    const customErr = { statusCode: 403, message: 'Forbidden access' };
    errorHandler(customErr, req as Request, res, next);
    expect(statusMock).toHaveBeenCalledWith(403);
    expect(jsonMock).toHaveBeenCalledWith({
      status: 'error',
      statusCode: 403,
      message: 'Forbidden access',
    });
  });

  it('handles generic error without statusCode', () => {
    const unknownErr = {};
    errorHandler(unknownErr, req as Request, res, next);
    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith({
      status: 'error',
      statusCode: 500,
      message: 'Internal Server Error',
    });
  });
});
