// fila FIFO simples para processar votos em ordem

const queue = [];

function enqueue(job) {
  queue.push(job);
}

function dequeue() {
  return queue.shift();
}

function hasJobs() {
  return queue.length > 0;
}

function size() {
  return queue.length;
}

module.exports = {
  enqueue,
  dequeue,
  hasJobs,
  size,
};
