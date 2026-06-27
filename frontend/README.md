# GestionCEG — Projet de stage L3

Application de gestion des etablissements scolaires CEG (etablissements, classes,
eleves, matieres, examens, notes), avec authentification.

- **Frontend** : React (Vite)
- **Backend** : Express.js
- **Base de donnees** : PostgreSQL
- **Authentification** : JWT (JSON Web Token) + mots de passe hashes avec bcrypt

## Structure du projet

```
GestionCEG/
├── backend/                  # API Express
│   ├── config/
│   │   └── db.js             # Connexion PostgreSQL (pool pg)
│   ├── controllers/          # Logique metier (1 fichier par ressource)
│   ├── middlewares/
│   │   └── auth.middleware.js   # Verification du token JWT
│   ├── models/                # Requetes SQL (1 fichier par table)
│   ├── routes/                # Definition des endpoints (1 fichier par ressource)
│   ├── .env.example
│   ├── package.json
│   └── server.js              # Point d'entree de l'API
│
├── frontend/                  # Application React (Vite)
│   ├── src/
│   │   ├── components/        # Composants reutilisables (Navbar, ProtectedRoute...)
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Etat global de connexion
│   │   ├── pages/              # Une page par ecran (Login, Eleves, Classes...)
│   │   ├── services/           # Appels API (axios) - 1 fichier par ressource
│   │   ├── App.jsx             # Routes de l'application
│   │   ├── main.jsx            # Point d'entree React
│   │   └── index.css
│   ├── index.html
│   ├── .env.example
│   └── package.json
│
├── database/
│   └── gestionceg.sql          # Script de creation de la base PostgreSQL
│
└── reference-php-original/     # Ancien projet PHP (juste pour reference, en desordre)
```

## Pourquoi cette structure (MVC simplifie) ?

- **models/** : uniquement les requetes SQL (parle a la base de donnees).
- **controllers/** : recoit la requete HTTP, appelle le model, renvoie la reponse JSON.
- **routes/** : fait le lien entre une URL (ex: `GET /api/eleves`) et une fonction du controller.
- **middlewares/** : code qui s'execute "avant" le controller (ici : verifier le token JWT).

Cote frontend :
- **services/** : tout le code qui parle a l'API (axios). Les pages n'appellent jamais
  axios directement, elles passent toujours par un service.
- **pages/** : un composant par ecran/route.
- **components/** : des morceaux d'interface reutilisables sur plusieurs pages.
- **context/** : l'etat partage par toute l'application (ici, qui est connecte).

## Installation et lancement

### 1. Base de donnees

La base existe deja dans ton pgAdmin (`gestionceg`). Si besoin de la recreer :

```bash
psql -U postgres -c "CREATE DATABASE gestionceg;"
psql -U postgres -d gestionceg -f database/gestionceg.sql
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Modifie le fichier .env avec TES identifiants PostgreSQL (utilisateur, mot de passe)
npm run dev
```

Le serveur demarre sur **http://localhost:5000**.
Teste qu'il fonctionne : http://localhost:5000/api/health

### 3. Frontend

Dans un **autre terminal** :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

L'application s'ouvre sur **http://localhost:5173**.

## Premiers pas une fois lance

1. Va sur `/register`, cree un compte en indiquant le numero (id_etab) d'un
   etablissement qui existe deja dans ta base (sinon tu auras une erreur "etablissement
   inexistant" — c'est normal, il faut un etablissement avant de pouvoir creer un
   utilisateur lie a lui).
2. Connecte-toi sur `/login`.
3. Cree des CISCO/ZAP directement en base (ou via Postman sur `/api/cisco` et `/api/zap`)
   si ce n'est pas deja fait, puis un etablissement, des classes, des matieres, des
   examens, des eleves.
4. Va sur "Notes" pour saisir les notes d'une classe pour un examen donne — la moyenne
   ponderee par les coefficients se calcule automatiquement.

## A faire ensuite (pistes d'amelioration)

- Generation de bulletins (PDF) par eleve et par examen.
- Statistiques par etablissement / classe (moyenne de classe, taux de reussite...).
- Gestion des CISCO/ZAP directement depuis l'interface (actuellement uniquement via l'API).
- Pagination des listes (eleves, classes) si le volume de donnees augmente.
- Validation plus poussee des formulaires cote frontend (ex: avec une librairie comme Yup).
