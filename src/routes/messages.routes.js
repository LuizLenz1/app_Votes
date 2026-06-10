const express = require('express');
const messagesService = require('../services/messages.service');

module.exports = function(io) {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json(messagesService.getLogs());
  });

  router.post('/', (req, res) => {
    const { sender, text, type } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        error: 'O texto do log de auditoria é obrigatório.'
      });
    }

    const newLog = messagesService.createLog(
      sender ? sender.trim() : 'Fiscal de Urna',
      text.trim(),
      type ? type.trim() : 'INFO'
    );

    if (io) {
      io.emit('new_message', newLog);
    }

    res.status(201).json(newLog);
  });

  return router;
};
