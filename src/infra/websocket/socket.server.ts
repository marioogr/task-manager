import { Server } from 'socket.io';
import type { Server as HttpServer } from 'http';

let io: Server | null = null;

export const initSocketServer = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });
  return io;
};

export const getSocketServer = () => {
  if (!io) {
    throw new Error('Socket.io server not initialized. Call initSocketServer first.');
  }
  return io;
};
