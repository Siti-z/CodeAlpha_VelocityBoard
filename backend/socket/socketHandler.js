let io;

module.exports = {
  init: (server) => {
    const { Server } = require("socket.io");
    io = new Server(server, {
      cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] }
    });

    io.on('connection', (socket) => {
      console.log('User connected:', socket.id);

      // Join a personal room for private notifications
      socket.on('setup_user', (userId) => {
        socket.join(userId);
        console.log(`User ${userId} joined personal room`);
      });

      // Join project room for board updates
      socket.on('join_project', (projectId) => {
        socket.join(projectId);
        console.log(`Socket joined project room: ${projectId}`);
      });

      socket.on('leave_project', (projectId) => {
        socket.leave(projectId);
      });

      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
      });
    });
    return io;
  },
  getIo: () => {
    if (!io) throw new Error("Socket.io not initialized!");
    return io;
  }
};