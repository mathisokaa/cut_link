const express = require('express');
const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'links.json');
const CODE_LENGTH = 6;

function loadLinks() {
  if (!fs.existsSync(DATA_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveLinks(links) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(links, null, 2));
}

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/shorten', (req, res) => {
  const { url, code: customCode } = req.body || {};

  if (typeof url !== 'string' || !isValidUrl(url)) {
    return res.status(400).json({ error: 'URL invalide. Merci de fournir une URL http(s) complète.' });
  }

  const links = loadLinks();

  let code = customCode;
  if (code) {
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(code)) {
      return res.status(400).json({ error: 'Le code personnalisé doit faire 3 à 20 caractères alphanumériques (- et _ autorisés).' });
    }
    if (links[code]) {
      return res.status(409).json({ error: 'Ce code est déjà utilisé, choisissez-en un autre.' });
    }
  } else {
    do {
      code = nanoid(CODE_LENGTH);
    } while (links[code]);
  }

  links[code] = { url, createdAt: new Date().toISOString(), clicks: 0 };
  saveLinks(links);

  const shortUrl = `${req.protocol}://${req.get('host')}/${code}`;
  res.json({ shortUrl, code, url });
});

app.get('/api/links', (req, res) => {
  res.json(loadLinks());
});

app.get('/:code', (req, res, next) => {
  const { code } = req.params;
  const links = loadLinks();
  const entry = links[code];

  if (!entry) return next();

  entry.clicks += 1;
  links[code] = entry;
  saveLinks(links);

  res.redirect(entry.url);
});

app.listen(PORT, () => {
  console.log(`cut_link démarré sur http://localhost:${PORT}`);
});
