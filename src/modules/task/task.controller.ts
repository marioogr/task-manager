import { Request, Response, NextFunction } from 'express';
import { TaskService } from './task.service';

export class TaskController {
  constructor(private taskService: TaskService) {}

  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const taskData = req.body;
      const newTask = await this.taskService.createTask(taskData);
      res.status(201).json({
        success: true,
        message: 'Tarea creada exitosamente',
        data: newTask,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const tasks = await this.taskService.getAllTasks();
      res.status(200).json({
        success: true,
        message: 'Tareas obtenidas exitosamente',
        data: tasks,
        count: tasks.length,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const task = await this.taskService.getTaskById(Number(id));
      res.status(200).json({
        success: true,
        message: 'Tarea obtenida exitosamente',
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const updatedTask = await this.taskService.updateTask(Number(id), updateData);
      res.status(200).json({
        success: true,
        message: 'Tarea actualizada exitosamente',
        data: updatedTask,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await this.taskService.deleteTask(Number(id));
      res.status(200).json({
        success: true,
        message: 'Tarea eliminada exitosamente',
      });
    } catch (error) {
      next(error);
    }
  }
}
