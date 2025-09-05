import type { Server } from 'socket.io';
import { eventBus } from './eventBus';
import { DOMAIN_EVENTS } from './domainEvents';

export const registerEventListeners = (io: Server) => {
  const taskNamespace = io.of('/task');

  eventBus.on(DOMAIN_EVENTS.TASK_CREATED, (task) => {
    taskNamespace.emit(DOMAIN_EVENTS.TASK_CREATED, task);
  });

  eventBus.on(DOMAIN_EVENTS.TASK_UPDATED, (task) => {
    taskNamespace.emit(DOMAIN_EVENTS.TASK_UPDATED, task);
  });

  eventBus.on(DOMAIN_EVENTS.TASK_DELETED, (taskId) => {
    taskNamespace.emit(DOMAIN_EVENTS.TASK_DELETED, taskId);
  });
};
