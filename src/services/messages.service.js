const auditLogs = [
  {
    id: '1',
    type: 'SYSTEM',
    sender: 'Servidor Central',
    text: 'Sistema de votação iVote iniciado com sucesso.',
    timestamp: new Date(Date.now() - 60000).toISOString()
  }
];

function getLogs() {
  return auditLogs;
}

function createLog(sender, text, type = 'INFO') {
  const newLog = {
    id: Date.now().toString(),
    type: type || 'INFO',
    sender: sender || 'Sistema',
    text,
    timestamp: new Date().toISOString()
  };
  auditLogs.push(newLog);
  return newLog;
}

module.exports = {
  getLogs,
  createLog
};
