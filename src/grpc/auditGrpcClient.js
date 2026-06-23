const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, 'protos', 'voting.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const votingProto = grpc.loadPackageDefinition(packageDefinition).voting;

// Conecta ao servidor gRPC na porta 50051
const client = new votingProto.VotingService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

module.exports = client;
