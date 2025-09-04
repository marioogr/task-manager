import { NotFoundError } from '../../shared/errors';
import { TaskRepository } from './task.repository';
import { CreateTaskDTO, Task, UpdateTaskDTO } from './task.types';

export class TaskService {
  constructor(private taskRepository: TaskRepository) {}

  async createTask(taskData: CreateTaskDTO): Promise<Task> {
    return this.taskRepository.createTask(taskData);
  }

  async updateTask(id: Number, updatedTaskData: UpdateTaskDTO): Promise<Task> {
    if (!(await this.taskRepository.getById(Number(id)))) {
      throw new NotFoundError('Task not found');
    }
    return this.taskRepository.updateTask(id, updatedTaskData);
  }

  async getAllTasks(): Promise<Task[]> {
    return this.taskRepository.getAllTasks();
  }
  async getTaskById(id: number): Promise<Task> {
    const task = await this.taskRepository.getById(id);
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    return task;
  }
  async deleteTask(id: number): Promise<void> {
    if (!(await this.taskRepository.getById(id))) {
      throw new NotFoundError('Task not found');
    }
    return this.taskRepository.deleteTask(id);
  }
}
