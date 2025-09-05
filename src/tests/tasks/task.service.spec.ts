import { TaskService } from '../../modules/task/task.service';
import { UpdateTaskDTO } from '../../modules/task/task.types';
import { NotFoundError } from '../../shared/errors';

jest.mock('../../infra/websocket/events/eventBus', () => ({
  eventBus: {
    emit: jest.fn(),
  },
}));

describe('TaskService', () => {
  let taskService: TaskService;
  let mockTaskRepository: any;

  beforeEach(() => {
    mockTaskRepository = {
      createTask: jest.fn(),
      getById: jest.fn(),
      updateTask: jest.fn(),
      getAllTasks: jest.fn(),
      deleteTask: jest.fn(),
    };
    taskService = new TaskService(mockTaskRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createTask', () => {
    it('should create a new task and emit TASK_CREATED event', async () => {
      const taskData = { title: 'Test Task', description: 'Test Description' };
      const createdTask = { id: 1, ...taskData, status: 'pendiente' };
      mockTaskRepository.createTask.mockResolvedValue(createdTask);

      const result = await taskService.createTask(taskData);
      expect(result).toEqual(createdTask);
      expect(mockTaskRepository.createTask).toHaveBeenCalledWith(taskData);
      expect(require('../../infra/websocket/events/eventBus').eventBus.emit).toHaveBeenCalledWith(
        'task.created',
        createdTask,
      );
    });
  });
  describe('updateTask', () => {
    it('should update an existing task and emit TASK_UPDATED event', async () => {
      const id = 1;
      const updatedData: UpdateTaskDTO = { status: 'completada' };
      const existingTask = { id, title: 'Old Task', description: 'Old Desc', status: 'pendiente' };
      const updatedTask = { ...existingTask, ...updatedData };

      mockTaskRepository.getById.mockResolvedValue(existingTask);
      mockTaskRepository.updateTask.mockResolvedValue(updatedTask);
      const result = await taskService.updateTask(id, updatedData);
      expect(result).toEqual(updatedTask);
      expect(mockTaskRepository.getById).toHaveBeenCalledWith(id);
      expect(mockTaskRepository.updateTask).toHaveBeenCalledWith(id, updatedData);
      expect(require('../../infra/websocket/events/eventBus').eventBus.emit).toHaveBeenCalledWith(
        'task.updated',
        { id: updatedTask.id, status: updatedTask.status },
      );
    });
    it('should throw NotFoundError if task does not exist', async () => {
      const id = 999;
      const updatedData: UpdateTaskDTO = { status: 'completada' };
      mockTaskRepository.getById.mockResolvedValue(null);
      await expect(taskService.updateTask(id, updatedData)).rejects.toThrow(NotFoundError);
      expect(mockTaskRepository.getById).toHaveBeenCalledWith(id);
      expect(mockTaskRepository.updateTask).not.toHaveBeenCalled();
      expect(require('../../infra/websocket/events/eventBus').eventBus.emit).not.toHaveBeenCalled();
    });
  });
  describe('deleteTask', () => {
    it('should delete an existing task and emit TASK_DELETED event', async () => {
      const id = 1;
      const existingTask = {
        id,
        title: 'Task to Delete',
        description: 'Desc',
        status: 'pendiente',
      };

      mockTaskRepository.getById.mockResolvedValue(existingTask);
      mockTaskRepository.deleteTask.mockResolvedValue(undefined);
      await taskService.deleteTask(id);
      expect(mockTaskRepository.getById).toHaveBeenCalledWith(id);
      expect(mockTaskRepository.deleteTask).toHaveBeenCalledWith(id);
      expect(require('../../infra/websocket/events/eventBus').eventBus.emit).toHaveBeenCalledWith(
        'task.deleted',
        { id },
      );
    });
    it('should throw NotFoundError if task to delete does not exist', async () => {
      const id = 999;
      mockTaskRepository.getById.mockResolvedValue(null);
      await expect(taskService.deleteTask(id)).rejects.toThrow(NotFoundError);
      expect(mockTaskRepository.getById).toHaveBeenCalledWith(id);
      expect(mockTaskRepository.deleteTask).not.toHaveBeenCalled();
      expect(require('../../infra/websocket/events/eventBus').eventBus.emit).not.toHaveBeenCalled();
    });
  });

  describe('getAllTasks', () => {
    it('should return all tasks', async () => {
      const tasks = [
        { id: 1, title: 'Task 1', description: 'Desc 1', status: 'pendiente' },
        { id: 2, title: 'Task 2', description: 'Desc 2', status: 'completada' },
      ];
      mockTaskRepository.getAllTasks.mockResolvedValue(tasks);
      const result = await taskService.getAllTasks();
      expect(result).toEqual(tasks);
      expect(mockTaskRepository.getAllTasks).toHaveBeenCalled();
    });
  });

  describe('getTaskById', () => {
    it('should return the task if it exists', async () => {
      const id = 1;
      const task = { id, title: 'Task 1', description: 'Desc 1', status: 'pendiente' };
      mockTaskRepository.getById.mockResolvedValue(task);
      const result = await taskService.getTaskById(id);
      expect(result).toEqual(task);
      expect(mockTaskRepository.getById).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundError if task does not exist', async () => {
      const id = 999;
      mockTaskRepository.getById.mockResolvedValue(null);
      await expect(taskService.getTaskById(id)).rejects.toThrow(NotFoundError);
      expect(mockTaskRepository.getById).toHaveBeenCalledWith(id);
    });
  });
});
