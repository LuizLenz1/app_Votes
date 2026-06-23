const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const messagesService = require('../services/messages.service');

const PROTO_PATH = path.join(__dirname, 'protos', 'voting.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const votingProto = grpc.loadPackageDefinition(packageDefinition).voting;

function registerVote(call, callback) {
  const { option_id } = call.request;
  console.log(`[gRPC Server] Recebido voto para auditoria: ${option_id}`);
  const log = messagesService.createLog('Serviço gRPC', `Voto auditado: ${option_id}`, 'GRPC');
  callback(null, { message: `Voto ${option_id} auditado com sucesso.` });
}

function startVotingGrpcServer() {
  const server = new grpc.Server();
  
  // Registrar com ambos os nomes para evitar incompatibilidades de caixa de letra
  server.addService(votingProto.VotingService.service, {
    registerVote: registerVote,
    RegisterVote: registerVote,
  });

  const address = '0.0.0.0:50051';
  server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error(`Erro ao iniciar servidor gRPC: ${err.message}`);
      return;
    }
    console.log(`Servidor gRPC iniciado em ${address}`);
  });
}

module.exports = {
  startVotingGrpcServer,
};

