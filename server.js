const path = require('path');
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const configureSocketServer = require('./src/sockets/socketServer');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

configureSocketServer(io);

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'CapitolVote Voting API',
    timestamp: new Date().toISOString(),
  });
});

const votesRoutes = require('./src/routes/votes.routes')(io);
const messagesRoutes = require('./src/routes/messages.routes')(io);

app.use('/api/votes', votesRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/mensagens', messagesRoutes);

const { startVotingGrpcServer } = require('./src/grpc/votingGrpcServer');

server.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
  console.log('Aguardando conexões via HTTP e WebSockets...');
  
  // Iniciar servidor gRPC para auditoria
  startVotingGrpcServer();
});

