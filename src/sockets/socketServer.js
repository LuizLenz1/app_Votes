function configureSocketServer(io) {
  io.on('connection', (socket) => {
    console.log(`Cliente conectado via Socket.IO: ${socket.id}`);
  });
}

module.exports = configureSocketServer;
