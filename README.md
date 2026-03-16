
# FinanSee AI

Plateforme SaaS de gestion d’entreprise multi-tenant avec détection proactive des risques financiers.

## Vue d’ensemble

FinanSee AI combine la gestion opérationnelle quotidienne et l’analyse prédictive pour aider les entreprises à anticiper les risques.

Valeur ajoutée :
- Détection automatique d’anomalies sur factures et dépenses
- Suivi des risques financiers (trésorerie, retards de paiement, marges)
- Alertes intelligentes et cockpit de pilotage
- Gestion multi-tenant avec rôles et permissions

## Fonctionnalités principales

- Authentification sécurisée (inscription, connexion, mot de passe oublié)
- Gestion d’entreprise (tenant), utilisateurs et rôles RBAC
- Invitation de membres par email avec création de compte et mot de passe temporaire
- Gestion clients
- Gestion factures (création, statuts, suivi)
- Gestion dépenses (catégories, validation, analyse)
- Dashboard de risques et indicateurs financiers

## Stack technique

- Frontend : Angular 17 + TypeScript
- Backend : Node.js + Express + TypeScript
- Base de données : PostgreSQL
- Emails transactionnels : SMTP (Brevo recommandé)

## Structure du projet

ProjetDev/
- backend/
- frontend/
- README.md

## Prérequis

- Node.js 18 ou plus
- npm
- PostgreSQL 14 ou plus

## Installation

Backend :
1. Aller dans le dossier backend
2. Lancer npm install

Frontend :
1. Aller dans le dossier frontend
2. Lancer npm install

## Configuration

Créer le fichier .env avec les variables minimales suivantes :

NODE_ENV=development
PORT=3000
API_PREFIX=/api

DB_HOST=localhost
DB_PORT=5432
DB_NAME=finansee_db
DB_USER=postgres
DB_PASSWORD=your_db_password

JWT_SECRET=your_strong_secret
JWT_ACCESS_EXPIRATION=24h
JWT_REFRESH_EXPIRATION=30d

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your_brevo_smtp_login
SMTP_PASSWORD=your_brevo_smtp_key
EMAIL_FROM=your_verified_sender_email

FRONTEND_URL=http://localhost:4200
CORS_ORIGIN=http://localhost:4200


## Lancement en développement

Backend :
- npm --prefix backend run dev

Frontend :
- npm --prefix frontend start

Accès :
- Frontend : http://localhost:4200
- Backend : http://localhost:3000

## Flux invitation membre

1. Un admin invite un membre avec prénom, nom, email et rôle
2. Le backend crée le compte utilisateur (si nécessaire)
3. Un mot de passe temporaire est généré
4. Les identifiants sont envoyés par email
5. Le frontend affiche un popup de confirmation

## Endpoints API principaux

Auth :
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/forgot-password
- POST /api/auth/reset-password

Tenants :
- POST /api/tenants
- GET /api/tenants/profile
- PUT /api/tenants/profile

Users :
- GET /api/users
- PUT /api/users/:id/role

Invitations :
- POST /api/invitations/invite-member
- GET /api/invitations/tenant/:tenantId
- DELETE /api/invitations/:id

Clients :
- GET /api/clients
- POST /api/clients
- PUT /api/clients/:id
- DELETE /api/clients/:id

Factures :
- GET /api/invoices
- POST /api/invoices
- PATCH /api/invoices/:id/status

Dépenses :
- GET /api/expenses
- POST /api/expenses
- PUT /api/expenses/:id
- PATCH /api/expenses/:id/status

Risques :
- POST /api/risk/analyze
- GET /api/risk/score
- GET /api/risk/alerts
- GET /api/risk/kpis
- GET /api/risk/trend

## Scripts utiles

Backend :
- npm --prefix backend run dev
- npm --prefix backend run build
- npm --prefix backend start

Frontend :
- npm --prefix frontend start
- npm --prefix frontend run build

## Dépannage email SMTP

Si l’email ne part pas :
- Vérifier SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD
- Vérifier que SMTP_USER correspond au login SMTP Brevo
- Vérifier que EMAIL_FROM est un expéditeur validé dans Brevo
- Tester la connexion SMTP avec le script de test email backend

## Sécurité

- Mots de passe hashés (bcrypt)
- Authentification JWT
- Isolation stricte multi-tenant
- Contrôle d’accès RBAC
- Validation des entrées et gestion des erreurs

