# Pièces Auto — Application MERN

Plateforme de gestion et vente de pièces automobiles.

## Stack technique

| Côté | Technologies |
|------|-------------|
| Frontend | React 18, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express 4 |
| Base de données | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |

## Structure du projet

```
pieces-auto/
├── client/                  # Application React (Vite)
│   ├── src/
│   │   ├── components/      # Composants réutilisables
│   │   ├── pages/           # Pages / vues
│   │   ├── services/        # Appels API (fetch)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── vite.config.js
│
├── server/                  # API REST (Express)
│   ├── server.js            # Point d'entrée
│   ├── .env                 # Variables d'environnement
│   └── .env.example
│
└── README.md
```

## Démarrage rapide

### Prérequis
- Node.js ≥ 18
- MongoDB (local ou Atlas)

### 1. Configurer le serveur

```bash
cd server
cp .env.example .env
# Éditer .env avec votre MONGO_URI
npm install
npm run dev
```

Le serveur démarre sur **http://localhost:5000**

### 2. Démarrer le client

```bash
cd client
npm install
npm run dev
```

L'app démarre sur **http://localhost:3000**

## Variables d'environnement

### server/.env

| Variable | Description | Exemple |
|----------|-------------|---------|
| `PORT` | Port du serveur | `5000` |
| `MONGO_URI` | URI de connexion MongoDB | `mongodb://localhost:27017/pieces-auto` |
| `JWT_SECRET` | Clé secrète JWT | `une_cle_secrete_longue` |
| `NODE_ENV` | Environnement | `development` |

### client/.env

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | URL de l'API backend |

## Routes disponibles

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/health` | Vérification du serveur |
