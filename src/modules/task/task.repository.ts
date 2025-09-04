import { CreateTaskDTO, Task, UpdateTaskDTO } from './task.types';

export interface TaskRepository {
  createTask(taskData: CreateTaskDTO): Promise<Task>;
  getAllTasks(): Promise<Task[]>;
  getById(id: number): Promise<Task | null>;
  updateTask(id: Number, updatedTaskData: UpdateTaskDTO): Promise<Task>;
  deleteTask(id: number): Promise<void>;
}
