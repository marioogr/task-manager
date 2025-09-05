import type { Namespace, Server, Socket } from "socket.io";

export const registerTaskNamespace = (io: Server) => {
  const taskNamespace = io.of("/task");

  taskNamespace.on("connection", (socket: Socket) => {
    console.log(`Client connected to /task namespace: ${socket.id}`);
    
    socket.emit('welcome', { message: 'Connected to task namespace', socketId: socket.id });
    
    socket.on("disconnect", () => {
      console.log(`Client disconnected from /task namespace: ${socket.id}`);
    });
    
    socket.on("error", (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });
  
  return taskNamespace;
};

