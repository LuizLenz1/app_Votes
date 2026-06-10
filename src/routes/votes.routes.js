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
    voteWorker.startProcessing(io);

    console.log(`Voto enfileirado para: ${validOption.label} — fila: ${voteQueue.size()}`);

    return res.status(202).json({ message: 'Voto recebido. Aguarde a confirmação.' });
  });

  return router;
};
