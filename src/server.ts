import { createApp } from './app';
import { logger } from './config/logger';
import { initSocketServer } from './infra/websocket/socket.server';
import { registerTaskNamespace } from './infra/websocket/namespaces/task.namespace';
import { registerEventListeners } from './infra/websocket/events/listeners';
import http from 'http';


const app = createApp();
const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

const io = initSocketServer(server);

registerEventListeners(io);

registerTaskNamespace(io);

server.listen(PORT, () => {
  logger.info(`Server is running on http://localhost:${PORT}`);
  logger.info(`Socket.IO server is running on ws://localhost:${PORT}`);
  logger.info(`Task namespace available at /task`);
});
