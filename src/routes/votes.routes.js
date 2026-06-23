const express = require('express');
const voteQueue = require('../queue/voteQueue');
const voteWorker = require('../queue/voteWorker');
const votingService = require('../services/voting.service');

module.exports = function(io) {
  const router = express.Router();

  // retorna o estado atual da enquete
  router.get('/poll', (req, res) => {
    res.json(votingService.getPoll());
  });

  // enfileira o voto e responde imediatamente
  router.post('/', (req, res) => {
    const { optionId } = req.body;

    const validOption = votingService.getPoll().options.find(o => o.id === optionId);
    if (!validOption) {
      return res.status(400).json({ error: 'Opção de voto inválida.' });
    }

    voteQueue.enqueue({ optionId });
    
    // Notifica o tamanho da fila imediatamente via socket para melhor responsividade visual
    io.emit('queue_status', { size: voteQueue.size(), processing: true });
    
    voteWorker.startProcessing(io);

    console.log(`Voto enfileirado para: ${validOption.label} — fila: ${voteQueue.size()}`);

    return res.status(202).json({ status: 'queued', message: 'Voto recebido. Aguarde a confirmação.' });
  });

  return router;
};

