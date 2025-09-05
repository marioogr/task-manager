import { Router } from 'express';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { PrismaTaskRepository } from './task.repo.prisma';
import { validateBody, validateParams } from '../../middlewares/validate';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
} from './task.validators';

const taskRepository = new PrismaTaskRepository();
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

const router = Router();

router.post('/', validateBody(createTaskSchema), (req, res, next) =>
  taskController.createTask(req, res, next),
);

router.get('/', (req, res, next) => taskController.getAllTasks(req, res, next));

router.get('/:id', validateParams(taskIdSchema), (req, res, next) =>
  taskController.getTaskById(req, res, next),
);

router.put('/:id', validateParams(taskIdSchema), validateBody(updateTaskSchema), (req, res, next) =>
  taskController.updateTask(req, res, next),
);

router.delete('/:id', validateParams(taskIdSchema), (req, res, next) =>
  taskController.deleteTask(req, res, next),
);

export default router;
