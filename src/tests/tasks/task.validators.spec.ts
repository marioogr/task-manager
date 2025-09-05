import { z } from 'zod';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
} from '../../modules/task/task.validators';
import { ZodError } from 'zod';

describe('Task Validators', () => {
  describe('createTaskSchema', () => {
    it('should validate valid task creation data', () => {
      const validData = {
        title: 'Nueva tarea',
        description: 'Descripción de la tarea',
      };

      const result = createTaskSchema.parse(validData);

      expect(result).toEqual({
        title: 'Nueva tarea',
        description: 'Descripción de la tarea',
      });
    });


    it('should parse valid payload with title and description', () => {
      const data = { title: 'My Task', description: 'A valid description' };
      expect(() => createTaskSchema.parse(data)).not.toThrow();
    });

    it('should parse valid payload with title only', () => {
      const data = { title: 'Only Title' };
      expect(() => createTaskSchema.parse(data)).not.toThrow();
    });

    it('should throw if title is missing', () => {
      const data = { description: 'No title here' };
      expect(() => createTaskSchema.parse(data)).toThrow(ZodError);
    });

    it('should throw if title is empty', () => {
      const data = { title: '', description: 'Valid description' };
      expect(() => createTaskSchema.parse(data)).toThrow(ZodError);
    });

    it('should trim whitespace from title and description', () => {
      const validData = {
        title: '  Nueva tarea  ',
        description: '  Descripción de la tarea  ',
      };

      const result = createTaskSchema.parse(validData);

      expect(result.title).toBe('Nueva tarea');
      expect(result.description).toBe('Descripción de la tarea');
    });

    it('should fail with title longer than 100 characters', () => {
      const invalidData = {
        title: 'a'.repeat(101),
        description: 'Descripción válida',
      };

      expect(() => createTaskSchema.parse(invalidData)).toThrow();
    });

    it('should allow null description', () => {
      const validData = {
        title: 'Nueva tarea',
        description: null,
      };

      const result = createTaskSchema.parse(validData);

      expect(result.description).toBeNull();
    });
  });

  describe('updateTaskSchema', () => {
    it('should validate status update to pendiente', () => {
      const validData = {
        status: 'pendiente' as const,
      };

      const result = updateTaskSchema.parse(validData);

      expect(result).toEqual({
        status: 'pendiente',
      });
    });

    it('should validate status update to completada', () => {
      const validData = {
        status: 'completada' as const,
      };

      const result = updateTaskSchema.parse(validData);

      expect(result.status).toBe('completada');
    });

    it('should allow empty object', () => {
      const result = updateTaskSchema.parse({});

      expect(result).toEqual({});
    });

    it('should fail with invalid status', () => {
      const invalidData = {
        status: 'invalid_status',
      };

      expect(() => updateTaskSchema.parse(invalidData)).toThrow(ZodError);
    });

    it('should fail with null status', () => {
      const invalidData = {
        status: null,
      };

      expect(() => updateTaskSchema.parse(invalidData)).toThrow(ZodError);
    });
  });

  describe('taskIdSchema', () => {
    it('should validate and transform valid numeric string ID', () => {
      const validData = {
        id: '123',
      };

      const result = taskIdSchema.parse(validData);

      expect(result).toEqual({
        id: 123,
      });
    });

    it('should fail with non-numeric string', () => {
      const invalidData = {
        id: 'abc',
      };

      expect(() => taskIdSchema.parse(invalidData)).toThrow();
    });

    it('should fail with zero or negative number', () => {
      const invalidData = {
        id: '0',
      };

      expect(() => taskIdSchema.parse(invalidData)).toThrow();
    });
  });
});
