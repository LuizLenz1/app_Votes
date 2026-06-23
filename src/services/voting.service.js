const Mutex = require('../concurrency/mutex');
const mutex = new Mutex();

const poll = {
    question: 'Quem deve vencer a eleicao presidencial dos EUA?',
  options: [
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
      party: 'Alianca Constitucional',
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
  ],
};

function getPoll() {
  return poll;
}

async function registerVote(optionId) {
  await mutex.acquire();
  try {
    const selectedOption = poll.options.find((option) => option.id === optionId);

    if (!selectedOption) {
      return null;
    }

    // Simular latência na região crítica para demonstrar concorrência/exclusão mútua
    await new Promise((resolve) => setTimeout(resolve, 50));

    selectedOption.votes += 1;
    return selectedOption;
  } finally {
    mutex.release();
  }
}

module.exports = {
  getPoll,
  registerVote,
};

