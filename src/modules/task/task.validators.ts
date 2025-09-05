import { z } from 'zod';

const TaskStatus = ['pendiente', 'completada'] as const;

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(1, 'El título es requerido')
    .max(100, 'El título debe tener menos de 100 caracteres')
    .trim(),
  description: z
    .string()
    .max(500, 'La descripción debe tener menos de 500 caracteres')
    .trim()
    .optional()
    .nullable(),
});

export const updateTaskSchema = z.object({
  status: z
    .enum(TaskStatus, {
      message: 'El estado debe ser: pending, in_progress o completed',
    })
    .optional(),
});

export const taskIdSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'El ID debe ser un número válido')
    .transform(Number)
    .refine((val) => val > 0, 'El ID debe ser mayor a 0'),
});
