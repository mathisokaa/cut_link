# cut_link

Outil simple pour raccourcir des liens trop longs (ex: un lien Amazon interminable) en un lien court.

## Fonctionnement

Collez une URL dans le champ, cliquez sur "Raccourcir", et récupérez un lien court du type
`http://localhost:3000/AbC123` qui redirige automatiquement vers l'URL d'origine.

Vous pouvez aussi choisir un code personnalisé (ex: `/mon-produit`).

## Installation

```bash
npm install
```

## Lancement

```bash
npm start
```

Puis ouvrez [http://localhost:3000](http://localhost:3000).

## API

- `POST /api/shorten` — body `{ "url": "https://...", "code": "optionnel" }` → `{ shortUrl, code, url }`
- `GET /:code` — redirige vers l'URL d'origine
- `GET /api/links` — liste tous les liens créés (stockage local en JSON, fichier `data/links.json`)
