import { PrismaTaskRepository } from '../../../src/modules/task/task.repo.prisma';
import { prisma } from '../../../src/infra/prismaClient';
import { CreateTaskDTO, UpdateTaskDTO } from '../../../src/modules/task/task.types';

jest.mock('../../../src/infra/prismaClient', () => ({
  prisma: {
    task: {
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const mockedPrisma = prisma as unknown as {
  task: {
    create: jest.Mock;
    update: jest.Mock;
    findMany: jest.Mock;
    findUnique: jest.Mock;
    delete: jest.Mock;
  };
};

describe('PrismaTaskRepository', () => {
  let repo: PrismaTaskRepository;

  beforeEach(() => {
    repo = new PrismaTaskRepository();
    jest.clearAllMocks();
  });

  it('should create a new task', async () => {
    const input: CreateTaskDTO = { title: 'Test Task', description: 'Test Description' };
    const createdTask = {
      id: 1,
      title: 'Test Task',
      description: 'Test Description',
      status: 'pendiente',
    };
    mockedPrisma.task.create.mockResolvedValue(createdTask);

    const result = await repo.createTask(input);

    expect(mockedPrisma.task.create).toHaveBeenCalledWith({
      data: { title: input.title, description: input.description, status: 'pendiente' },
    });
    expect(result).toEqual(createdTask);
  });

  it('should update a task status', async () => {
    const id = 2;
    const updateDto: UpdateTaskDTO = { status: 'completada' };
    const updatedTask = { id, title: 'Old', description: 'Desc', status: 'completada' };
    mockedPrisma.task.update.mockResolvedValue(updatedTask);

    const result = await repo.updateTask(id, updateDto);

    expect(mockedPrisma.task.update).toHaveBeenCalledWith({
      where: { id },
      data: { status: updateDto.status },
    });
    expect(result).toEqual(updatedTask);
  });

  it('should retrieve all tasks', async () => {
    const tasks = [
      { id: 1, title: 'A', description: 'a', status: 'pendiente' },
      { id: 2, title: 'B', description: 'b', status: 'completada' },
    ];
    mockedPrisma.task.findMany.mockResolvedValue(tasks);

    const result = await repo.getAllTasks();

    expect(mockedPrisma.task.findMany).toHaveBeenCalled();
    expect(result).toEqual(tasks);
  });

  it('should retrieve a task by id when it exists', async () => {
    const task = { id: 3, title: 'X', description: 'x', status: 'pendiente' };
    mockedPrisma.task.findUnique.mockResolvedValue(task);

    const result = await repo.getById(3);

    expect(mockedPrisma.task.findUnique).toHaveBeenCalledWith({ where: { id: 3 } });
    expect(result).toEqual(task);
  });

  it('should return null when getById finds nothing', async () => {
    mockedPrisma.task.findUnique.mockResolvedValue(null);

    const result = await repo.getById(999);

    expect(mockedPrisma.task.findUnique).toHaveBeenCalledWith({ where: { id: 999 } });
    expect(result).toBeNull();
  });

  it('should delete a task by id', async () => {
    mockedPrisma.task.delete.mockResolvedValue({});

    await repo.deleteTask(4);

    expect(mockedPrisma.task.delete).toHaveBeenCalledWith({ where: { id: 4 } });
  });
});
