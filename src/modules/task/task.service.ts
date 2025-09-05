import { eventBus } from '../../infra/websocket/events/eventBus';
import { DOMAIN_EVENTS } from '../../infra/websocket/events/domainEvents';
import { NotFoundError } from '../../shared/errors';
import { TaskRepository } from './task.repository';
import { CreateTaskDTO, Task, UpdateTaskDTO } from './task.types';

export class TaskService {
  constructor(private taskRepository: TaskRepository) {}

  async createTask(taskData: CreateTaskDTO): Promise<Task> {
    const newTask = await this.taskRepository.createTask(taskData);
    
    eventBus.emit(DOMAIN_EVENTS.TASK_CREATED, newTask);
    
    return newTask;
  }

  async updateTask(id: Number, updatedTaskData: UpdateTaskDTO): Promise<Task> {
    if (!(await this.taskRepository.getById(Number(id)))) {
      throw new NotFoundError('Task not found');
    }
    
    const updatedTask = await this.taskRepository.updateTask(id, updatedTaskData);
    
    eventBus.emit(DOMAIN_EVENTS.TASK_UPDATED, {
      id: updatedTask.id,
      status: updatedTask.status,
    });
    
    return updatedTask;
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
    
    await this.taskRepository.deleteTask(id);
    
    eventBus.emit(DOMAIN_EVENTS.TASK_DELETED, { id });
  }
}
