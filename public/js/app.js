const socket = io();

// referencias do DOM
const pollTitle        = document.querySelector('#poll-title');
const pollOptions      = document.querySelector('#poll-options');
const feedbackBar      = document.querySelector('#feedback-bar');
const feedbackText     = document.querySelector('#feedback-text');
const totalVotesEl     = document.querySelector('#total-votes');
const activityFeed     = document.querySelector('#audit-log-stream');
const connectionStatus = document.querySelector('#connection-status');
const queueStatusEl    = document.querySelector('#queue-status-pill');
const queueStatusText  = document.querySelector('#queue-status-text');

// dados de fallback caso o servidor não responda
const fallbackOptions = [
  {
    id: 'eleanor-brooks',
    label: 'Eleanor Brooks',
    party: 'Partido Federal Progressista',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=320&h=320&q=80',
    votes: 0,
  },
  {
    id: 'marcus-reed',
    label: 'Marcus Reed',
    party: 'Aliança Constitucional',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=320&h=320&q=80',
    votes: 0,
  },
  {
    id: 'sofia-carter',
    label: 'Sofia Carter',
    party: 'Movimento Popular Americano',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=320&h=320&q=80',
    votes: 0,
  },
];

socket.on('connect', () => {
  setConnectionStatus('online', 'Conectado');
});

socket.on('disconnect', () => {
  setConnectionStatus('offline', 'Desconectado');
});

// voto confirmado pelo worker — atualiza tela e desbloqueia os cards
socket.on('vote_update', (poll) => {
  renderCandidates(poll.options);
  setCardsDisabled(false);
  setFeedback('Voto confirmado com sucesso!', 'success');
});

socket.on('new_message', (log) => {
  appendActivity(log);
});

socket.on('queue_status', (status) => {
  if (status && (status.size > 0 || status.processing)) {
    queueStatusEl.style.display = 'flex';
    queueStatusText.textContent = `Fila: ${status.size} voto${status.size !== 1 ? 's' : ''}`;
  } else {
    queueStatusEl.style.display = 'none';
  }
});

function setConnectionStatus(state, label) {
  connectionStatus.querySelector('.status-dot').className = `status-dot ${state}`;
  connectionStatus.querySelector('.status-text').textContent = label;
}

function setFeedback(message, type = '') {
  feedbackBar.className = `feedback-bar ${type}`.trim();
  feedbackText.textContent = message;
}

function setCardsDisabled(disabled) {
  document.querySelectorAll('.candidate-card').forEach((btn) => {
    btn.disabled = disabled;
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderCandidates(options) {
  const total = options.reduce((sum, o) => sum + (o.votes || 0), 0);
  totalVotesEl.textContent = total.toLocaleString('pt-BR');

  pollOptions.innerHTML = '';

  options.forEach((option) => {
    const pct = total > 0 ? Math.round(((option.votes || 0) / total) * 100) : 0;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'candidate-card';

    card.innerHTML = `
      <div class="card-progress" style="width: ${pct}%"></div>
      <img
        class="candidate-photo"
        src="${escapeHtml(option.image)}"
        alt="Foto de ${escapeHtml(option.label)}"
        loading="lazy"
      />
      <div class="candidate-info">
        <span class="candidate-name">${escapeHtml(option.label)}</span>
        <span class="candidate-party">${escapeHtml(option.party)}</span>
      </div>
      <div class="candidate-stats">
        <span class="candidate-percent">${pct}%</span>
        <span class="candidate-raw-votes">${option.votes || 0} ${option.votes === 1 ? 'voto' : 'votos'}</span>
      </div>
    `;

    card.addEventListener('click', () => castVote(option.id));
    pollOptions.appendChild(card);
  });
}

function appendActivity(log) {
  const time = new Date(log.timestamp).toLocaleTimeString('pt-BR');

  const labelMap = {
    VOTE:   'Voto',
    INFO:   'Info',
    SYSTEM: 'Sistema',
  };
  const label = labelMap[log.type] || log.type;

  const item = document.createElement('div');
  item.className = 'activity-item';
  item.innerHTML = `
    <span class="activity-time">${time}</span>
    <span class="activity-text">
      <span class="activity-type-badge ${escapeHtml(log.type)}">${label}</span>
      ${escapeHtml(log.text)}
    </span>
  `;
  activityFeed.prepend(item);

  // mantém no máximo 30 itens no feed
  while (activityFeed.children.length > 30) {
    activityFeed.removeChild(activityFeed.lastChild);
  }
}

async function castVote(optionId) {
  setCardsDisabled(true);
  setFeedback('Processando seu voto...');

  try {
    const response = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Não foi possível registrar o voto.');
    }

    // servidor aceitou — os cards ficam bloqueados até o socket confirmar
    setFeedback('Voto recebido. Aguardando confirmação...');
  } catch (err) {
    setFeedback(err.message, 'error');
    setCardsDisabled(false);
  }
}

async function loadPoll() {
  try {
    const response = await fetch('/api/votes/poll');
    const poll = await response.json();
    pollTitle.textContent = poll.question;
    renderCandidates(poll.options);
  } catch {
    pollTitle.textContent = 'Eleição Presidencial dos EUA';
    renderCandidates(fallbackOptions);
    setFeedback('Servidor indisponível. Exibindo dados locais.', 'error');
  }
}

async function loadLogs() {
  try {
    const response = await fetch('/api/messages');
    const logs = await response.json();
    logs.slice(-10).reverse().forEach(appendActivity);
  } catch {
    // sem histórico, o feed vai funcionar normalmente via socket
  }
}

loadPoll();
loadLogs();
