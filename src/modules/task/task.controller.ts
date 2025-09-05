import { Request, Response, NextFunction } from 'express';
import { TaskService } from './task.service';

export class TaskController {
  constructor(private taskService: TaskService) {}

  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { title, description } = req.body;
      const newTask = await this.taskService.createTask({ title, description });
      res.status(201).json(newTask);
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const updatedTask = await this.taskService.updateTask(Number(id), {
        status,
      });
      res.status(200).json(updatedTask);
    } catch (error) {
      next(error);
    }
  }
  async getAllTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const tasks = await this.taskService.getAllTasks();
      res.status(200).json(tasks);
    } catch (error) {
      next(error);
    }
  }
  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await this.taskService.deleteTask(Number(id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
