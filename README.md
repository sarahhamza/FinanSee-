# FinanSee AI / FinanSee - Plateforme SaaS de Gestion d'Entreprise PrÃ©dictive

## ðŸš€ Vue d'ensemble

**FinanSee AI** s'appuie sur la base applicative FinanSee pour proposer une plateforme SaaS de gestion d'entreprise combinant opÃ©rations quotidiennes et dÃ©tection proactive des risques financiers.

### Valeur ajoutÃ©e unique
- âœ… DÃ©tection automatique des anomalies sur factures et dÃ©penses
- âœ… PrÃ©diction des risques financiers (trÃ©sorerie, retards paiement)
- âœ… Dashboard de risques consolidÃ© avec alertes intelligentes
- âœ… Approche proactive vs rÃ©active

### Modules dÃ©sormais disponibles
- âœ… Gestion clients avec suivi du portefeuille et des encaissements
- âœ… Facturation tenant-aware avec suivi des statuts et du recouvrement
- âœ… Gestion des dÃ©penses et catÃ©gorisation pour analyses de coÃ»ts
- âœ… Cockpit de risques IA avec score global, KPI et alertes actionnables

## ðŸ“‹ Avancement produit

**Socle existant** : authentification, multi-tenant, gestion utilisateurs

**Nouveaux blocs FinanSee AI livrÃ©s** : clients, factures, dÃ©penses, moteur de risques et cockpit prÃ©dictif

### User Stories fondations
- US-001 : Inscription utilisateur
- US-002 : Connexion sÃ©curisÃ©e
- US-003 : RÃ©initialisation mot de passe
- US-004 : CrÃ©ation tenant (entreprise)
- US-005 : Configuration entreprise
- US-006 : Invitation membres
- US-007 : Attribution des rÃ´les (RBAC)
- US-008 : Acceptation invitation
- US-009 : Historisation automatique (prÃ©paration IA)

### Extension FinanSee AI
- Gestion des clients et de leurs conditions de paiement
- CrÃ©ation et suivi des factures avec Ã©tats mÃ©tier
- Enregistrement et validation des dÃ©penses
- DÃ©tection proactive des retards, tensions de trÃ©sorerie, anomalies de dÃ©penses et faibles marges

## ðŸ—ï¸ Architecture

### Stack technique
- **Frontend** : Angular 17+ (TypeScript)
- **Backend** : Express.js (Node.js + TypeScript)
- **Base de donnÃ©es** : PostgreSQL
- **IA** : Python (scikit-learn, pandas) - Sprint 5+

### Structure monorepo
```
finansee/
â”œâ”€â”€ backend/          # API Express.js + PostgreSQL
â”œâ”€â”€ frontend/         # Application Angular
â”œâ”€â”€ docs/             # Documentation Sprint 1
â””â”€â”€ README.md
```

## ðŸ› ï¸ Installation et dÃ©marrage

### PrÃ©requis
- Node.js 18+
- PostgreSQL 14+
- pnpm (recommandÃ©) ou npm

### Backend

```powershell
cd backend
npm install
# Copier .env.example vers .env et configurer la BDD
npm run dev
```

Le backend dÃ©marre sur `http://localhost:3000`

### Frontend

```powershell
cd frontend
npm install
npm start
```

Le frontend démarre sur `http://localhost:4200`

### Base de donnÃ©es

```powershell
# Créer la base de données PostgreSQL
psql -U postgres
CREATE DATABASE finansee_dev;

# Les migrations seront appliquées au démarrage du backend
```

## Roles et permissions (RBAC)

| RÃ´le | Description | Permissions |
|------|-------------|-------------|
| **Platform Admin** | Administrateur technique | Gestion globale des tenants |
| **Business Owner** | Dirigeant | Vision stratÃ©gique, dashboard risques |
| **Business Admin** | Gestionnaire | Gestion utilisateurs, rÃ´les |
| **Accountant** | Comptable | Facturation, dÃ©penses, reporting |
| **Team Member** | Collaborateur | Saisie dÃ©penses, consultation limitÃ©e |

## ðŸ“– Documentation complÃ¨te

Voir le dossier [docs/](docs/) pour :
- SpÃ©cifications dÃ©taillÃ©es Sprint 1
- Backlog produit priorisÃ©
- Diagrammes UML (cas d'utilisation)
- SchÃ©ma base de donnÃ©es
- API documentation

## ðŸ” SÃ©curitÃ©

- Chiffrement des mots de passe (bcrypt)
- JWT pour l'authentification
- HTTPS en production
- Isolation stricte multi-tenant
- RBAC (Role-Based Access Control)

## ðŸ§ª Tests

```powershell
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## ðŸ“… Roadmap Sprints

| Sprint | Focus | DurÃ©e |
|--------|-------|-------|
| **Sprint 1** | Fondations (auth, multi-tenant) | 2 sem âœ… |
| Sprint 2 | Clients & Facturation + IA Anomalies | 2 sem |
| Sprint 3 | Facturation avancÃ©e + IA | 2 sem |
| Sprint 4 | DÃ©penses & Reporting + IA | 2 sem |
| Sprint 5 | IA Risques financiers | 2 sem |
| Sprint 6 | Dashboard IA & Finalisation | 2 sem |

## ðŸ‘¥ Ã‰quipe SCRUM

- **Scrum Master** : DÃ©veloppeur 1
- **Product Owner** : Chef de projet
- **DÃ©veloppeur Fullstack** : DÃ©veloppeur 2
- **DÃ©veloppeur IA/Backend** : DÃ©veloppeur 3

## ðŸ“„ Licence

PropriÃ©taire - Tous droits rÃ©servÃ©s

---

**FinanSee AI** - Une plateforme de gestion prÃ©dictive pour TPE/PME

