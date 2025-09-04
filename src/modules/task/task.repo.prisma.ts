import { TaskRepository } from './task.repository';
import { CreateTaskDTO, Task, UpdateTaskDTO } from './task.types';
import { prisma } from '../../infra/prismaClient';

export class PrismaTaskRepository implements TaskRepository {
  async createTask(taskData: CreateTaskDTO): Promise<Task> {
    const newTask = await prisma.task.create({
      data: {
        title: taskData.title,
        description: taskData?.description,
        status: 'pendiente',
      },
    });
    return newTask;
  }
  async updateTask(id: number, updatedTaskData: UpdateTaskDTO): Promise<Task> {
    const updatedTask = await prisma.task.update({
      where: { id: Number(id) },
      data: {
        status: updatedTaskData.status,
      },
    });
    return updatedTask;
  }
  async getAllTasks(): Promise<Task[]> {
    return prisma.task.findMany();
  }
  async getById(id: number): Promise<Task | null> {
    return prisma.task.findUnique({
      where: { id },
    });
  }
  async deleteTask(id: number): Promise<void> {
    await prisma.task.delete({
      where: { id },
    });
  }
}
