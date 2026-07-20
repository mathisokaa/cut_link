const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url-input');
const codeInput = document.getElementById('code-input');
const resultBox = document.getElementById('result');
const shortLink = document.getElementById('short-link');
const copyBtn = document.getElementById('copy-btn');
const errorBox = document.getElementById('error');
const historyList = document.getElementById('history-list');

const HISTORY_KEY = 'cutlink_history';

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(entry) {
  const history = getHistory();
  history.unshift(entry);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
}

function renderHistory() {
  const history = getHistory();
  historyList.innerHTML = '';
  history.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="${item.shortUrl}" target="_blank" rel="noopener">${item.shortUrl}</a>
      <span class="original">${item.url}</span>
    `;
    historyList.appendChild(li);
  });
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
  resultBox.classList.add('hidden');
}

function showResult(shortUrl) {
  shortLink.href = shortUrl;
  shortLink.textContent = shortUrl;
  resultBox.classList.remove('hidden');
  errorBox.classList.add('hidden');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.classList.add('hidden');

  const url = urlInput.value.trim();
  const code = codeInput.value.trim();

  try {
    const response = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, code: code || undefined }),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || 'Une erreur est survenue.');
      return;
    }

    showResult(data.shortUrl);
    saveHistory(data);
    renderHistory();
    form.reset();
  } catch (err) {
    showError('Impossible de contacter le serveur.');
  }
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shortLink.href);
    copyBtn.textContent = 'Copié !';
    setTimeout(() => (copyBtn.textContent = 'Copier'), 1500);
  } catch {
    // clipboard API unavailable, ignore silently
  }
});

renderHistory();
