// processa os votos da fila um por vez, de forma assíncrona

const queue = require('./voteQueue');
const votingService = require('../services/voting.service');
const messagesService = require('../services/messages.service');
const auditClient = require('../grpc/auditGrpcClient');

let isProcessing = false;

// inicia o processamento se ainda não estiver rodando
function startProcessing(io) {
  if (isProcessing) return;
  processNext(io);
}

async function processNext(io) {
  if (!queue.hasJobs()) {
    isProcessing = false;
    io.emit('queue_status', { size: 0, processing: false });
    return;
  }

  isProcessing = true;
  const job = queue.dequeue();

  io.emit('queue_status', { size: queue.size(), processing: true });

  // simula um delay de processamento
  await new Promise((resolve) => setTimeout(resolve, 1200));

  const selectedOption = await votingService.registerVote(job.optionId);

  if (selectedOption) {
    // Audita o voto via gRPC
    auditClient.RegisterVote({ option_id: job.optionId }, (error, response) => {
      if (error) {
        console.error(`[Worker - gRPC Client] Erro na auditoria gRPC: ${error.message}`);
      } else {
        console.log(`[Worker - gRPC Client] Sucesso na auditoria gRPC: ${response.message}`);
      }
    });

    const logText = `Voto processado da fila para: ${selectedOption.label}`;
    const newLog = messagesService.createLog('Worker Assíncrono', logText, 'VOTE');

    io.emit('vote_update', votingService.getPoll());
    io.emit('new_message', newLog);
  }

  processNext(io);
}

module.exports = { startProcessing };

