# Swiver IA - Plateforme SaaS de Gestion d'Entreprise avec Intelligence Artificielle

## 🚀 Vue d'ensemble

**Swiver IA** est une plateforme SaaS de gestion d'entreprise qui combine les fonctionnalités classiques (facturation, dépenses, clients) avec une couche d'intelligence artificielle embarquée pour la détection proactive des risques financiers.

### Valeur ajoutée unique
- ✅ Détection automatique des anomalies sur factures et dépenses
- ✅ Prédiction des risques financiers (trésorerie, retards paiement)
- ✅ Dashboard de risques consolidé avec alertes intelligentes
- ✅ Approche proactive vs réactive

## 📋 Sprint 1 - Fondations (Actuel)

**Focus** : Authentification, multi-tenant, gestion utilisateurs

### User Stories Sprint 1
- US-001 : Inscription utilisateur
- US-002 : Connexion sécurisée
- US-003 : Réinitialisation mot de passe
- US-004 : Création tenant (entreprise)
- US-005 : Configuration entreprise
- US-006 : Invitation membres
- US-007 : Attribution des rôles (RBAC)
- US-008 : Acceptation invitation
- US-009 : Historisation automatique (préparation IA)

## 🏗️ Architecture

### Stack technique
- **Frontend** : Angular 17+ (TypeScript)
- **Backend** : Express.js (Node.js + TypeScript)
- **Base de données** : PostgreSQL
- **IA** : Python (scikit-learn, pandas) - Sprint 5+

### Structure monorepo
```
swiver-ia/
├── backend/          # API Express.js + PostgreSQL
├── frontend/         # Application Angular
├── docs/             # Documentation Sprint 1
└── README.md
```

## 🛠️ Installation et démarrage

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- pnpm (recommandé) ou npm

### Backend

```powershell
cd backend
npm install
# Copier .env.example vers .env et configurer la BDD
npm run dev
```

Le backend démarre sur `http://localhost:3000`

### Frontend

```powershell
cd frontend
npm install
npm start
```

Le frontend démarre sur `http://localhost:4200`

### Base de données

```powershell
# Créer la base de données PostgreSQL
psql -U postgres
CREATE DATABASE swiver_ia_dev;

# Les migrations seront appliquées au démarrage du backend
```

## 📊 Rôles et permissions (RBAC)

| Rôle | Description | Permissions |
|------|-------------|-------------|
| **Platform Admin** | Administrateur technique | Gestion globale des tenants |
| **Business Owner** | Dirigeant | Vision stratégique, dashboard risques |
| **Business Admin** | Gestionnaire | Gestion utilisateurs, rôles |
| **Accountant** | Comptable | Facturation, dépenses, reporting |
| **Team Member** | Collaborateur | Saisie dépenses, consultation limitée |

## 📖 Documentation complète

Voir le dossier [docs/](docs/) pour :
- Spécifications détaillées Sprint 1
- Backlog produit priorisé
- Diagrammes UML (cas d'utilisation)
- Schéma base de données
- API documentation

## 🔐 Sécurité

- Chiffrement des mots de passe (bcrypt)
- JWT pour l'authentification
- HTTPS en production
- Isolation stricte multi-tenant
- RBAC (Role-Based Access Control)

## 🧪 Tests

```powershell
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 📅 Roadmap Sprints

| Sprint | Focus | Durée |
|--------|-------|-------|
| **Sprint 1** | Fondations (auth, multi-tenant) | 2 sem ✅ |
| Sprint 2 | Clients & Facturation + IA Anomalies | 2 sem |
| Sprint 3 | Facturation avancée + IA | 2 sem |
| Sprint 4 | Dépenses & Reporting + IA | 2 sem |
| Sprint 5 | IA Risques financiers | 2 sem |
| Sprint 6 | Dashboard IA & Finalisation | 2 sem |

## 👥 Équipe SCRUM

- **Scrum Master** : Développeur 1
- **Product Owner** : Chef de projet
- **Développeur Fullstack** : Développeur 2
- **Développeur IA/Backend** : Développeur 3

## 📄 Licence

Propriétaire - Tous droits réservés

---

**Swiver IA** - La première plateforme de gestion prédictive pour TPE/PME
