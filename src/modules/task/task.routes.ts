import { Router } from 'express';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { PrismaTaskRepository } from './task.repo.prisma';
import { validate } from '../../middlewares/validate';
import { createTaskSchema } from './task.validators';

const taskRepository = new PrismaTaskRepository();
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

const router = Router();

router.post('/', validate(createTaskSchema), (req, res, next) =>
  taskController.createTask(req, res, next),
);
router.get('/', (req, res, next) => taskController.getAllTasks(req, res, next));
router.put('/:id', (req, res, next) => taskController.updateTask(req, res, next));
router.delete('/:id', (req, res, next) => taskController.deleteTask(req, res, next));

export default router;
