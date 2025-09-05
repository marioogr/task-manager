import z from 'zod';
import { createTaskSchema, updateTaskSchema } from './task.validators';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateTaskDTO = z.infer<typeof createTaskSchema>;

export type UpdateTaskDTO = z.infer<typeof updateTaskSchema>;
