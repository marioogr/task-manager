import { Request, Response, NextFunction } from 'express';
import { TaskController } from '../../modules/task/task.controller';
import { TaskService } from '../../modules/task/task.service';
import { Task, UpdateTaskDTO } from '../../modules/task/task.types';

describe('TaskController', () => {
  let taskService: jest.Mocked<TaskService>;
  let controller: TaskController;
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    taskService = {
      createTask: jest.fn(),
      updateTask: jest.fn(),
      getAllTasks: jest.fn(),
      deleteTask: jest.fn(),
    } as unknown as jest.Mocked<TaskService>;

    controller = new TaskController(taskService);

    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
    };
    next = jest.fn();
  });

  describe('createTask', () => {
    it('should create a task and respond with 201 and the new task', async () => {
      const newTask: Task = {
        id: 1,
        title: 'Test',
        description: 'Desc',
        status: 'pendiente',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      taskService.createTask.mockResolvedValue(newTask);
      req.body = { title: 'Test', description: 'Desc' };

      await controller.createTask(req as Request, res as Response, next);

      expect(taskService.createTask).toHaveBeenCalledWith({ title: 'Test', description: 'Desc' });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Tarea creada exitosamente',
        data: newTask,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should call next on error', async () => {
      const error = new Error('fail');
      taskService.createTask.mockRejectedValue(error);
      req.body = { title: 'x', description: 'y' };

      await controller.createTask(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('updateTask', () => {
    it('should update a task and respond with 200 and the updated task', async () => {
      const task: Task = {
        id: 2,
        title: 'Old',
        description: 'Old Desc',
        status: 'pendiente',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      taskService.updateTask.mockResolvedValue(task);
      req.params = { id: '2' };
      req.body = { status: 'completada' };

      await controller.updateTask(req as Request, res as Response, next);

      expect(taskService.updateTask).toHaveBeenCalledWith(2, { status: 'completada' });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Tarea actualizada exitosamente',
        data: task,
      });
    });

    it('should call next on error', async () => {
      const error = new Error('update fail');
      taskService.updateTask.mockRejectedValue(error);
      req.params = { id: '3' };
      req.body = { status: 'pendiente' };

      await controller.updateTask(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('getAllTasks', () => {
    it('should get all tasks and respond with 200 and the tasks array', async () => {
      const tasks: Task[] = [
        {
          id: 1,
          title: 'Task 1',
          description: 'Desc 1',
          status: 'pendiente',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 2,
          title: 'Task 2',
          description: 'Desc 2',
          status: 'completada',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      taskService.getAllTasks.mockResolvedValue(tasks);

      await controller.getAllTasks(req as Request, res as Response, next);

      expect(taskService.getAllTasks).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Tareas obtenidas exitosamente',
        data: tasks,
        count: tasks.length,
      });
    });

    it('should call next on error', async () => {
      const error = new Error('fetch fail');
      taskService.getAllTasks.mockRejectedValue(error);

      await controller.getAllTasks(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('deleteTask', () => {
    it('should delete a task and respond with 204', async () => {
      taskService.deleteTask.mockResolvedValue();
      req.params = { id: '5' };

      await controller.deleteTask(req as Request, res as Response, next);

      expect(taskService.deleteTask).toHaveBeenCalledWith(5);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Tarea eliminada exitosamente',
      });
    });

    it('should call next on error', async () => {
      const error = new Error('delete fail');
      taskService.deleteTask.mockRejectedValue(error);
      req.params = { id: '6' };

      await controller.deleteTask(req as Request, res as Response, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
