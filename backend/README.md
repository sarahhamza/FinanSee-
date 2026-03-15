# FinanSee AI - Backend API

## ðŸš€ DÃ©marrage rapide

### PrÃ©requis
- Node.js 18+
- PostgreSQL 14+
- npm ou pnpm

### Installation

```powershell
cd backend
npm install
```

### Configuration

Copier `.env.example` vers `.env` et configurer :

```powershell
cp .env.example .env
```

Variables importantes :
- `DB_NAME` : nom de la base de données PostgreSQL
- `DB_USER` / `DB_PASSWORD` : identifiants PostgreSQL
- `JWT_SECRET` : clé secrète JWT (générer une clé forte)
- `SMTP_*` : configuration email (Gmail, SendGrid, etc.)

### Créer la base de données

```sql
psql -U postgres
CREATE DATABASE finansee_db;
\q
```

### Configuration de la base de données

**Option 1 - Mode dÃ©veloppement (rapide)** :
```powershell
npm run dev
```
Les tables sont crÃ©Ã©es automatiquement via `sequelize.sync()`.

**Option 2 - Mode production (migrations)** :
```powershell
# ExÃ©cuter les migrations
npm run migrate:up

# Lancer le serveur
npm start
```

ðŸ“– **Pour plus de dÃ©tails sur les migrations, consultez [MIGRATIONS_GUIDE.md](../docs/MIGRATIONS_GUIDE.md)**

### Lancer en dÃ©veloppement

```powershell
npm run dev
```

Le serveur dÃ©marre sur `http://localhost:3000`

## ðŸ“ Structure du projet

```
backend/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ config/           # Configuration (database, etc.)
â”‚   â”œâ”€â”€ models/           # ModÃ¨les Sequelize (User, Tenant, Role, etc.)
â”‚   â”œâ”€â”€ routes/           # Routes Express (auth, tenants, users, invitations)
â”‚   â”œâ”€â”€ middlewares/      # Middlewares (auth, errorHandler, etc.)
â”‚   â”œâ”€â”€ controllers/      # ContrÃ´leurs (Ã  implÃ©menter Sprint 1)
â”‚   â”œâ”€â”€ services/         # Services mÃ©tier (Ã  implÃ©menter Sprint 1)
â”‚   â”œâ”€â”€ utils/            # Utilitaires (logger, validators, etc.)
â”‚   â””â”€â”€ index.ts          # Point d'entrÃ©e
â”œâ”€â”€ logs/                 # Logs (auto-crÃ©Ã©s)
â”œâ”€â”€ uploads/              # Fichiers uploadÃ©s (logos)
â”œâ”€â”€ .env                  # Variables d'environnement (non versionnÃ©)
â”œâ”€â”€ .env.example          # Template des variables
â”œâ”€â”€ package.json
â””â”€â”€ tsconfig.json
```

## ðŸ—„ï¸ ModÃ¨les de donnÃ©es

### User
- id (UUID)
- email (unique)
- passwordHash
- firstName, lastName
- emailVerified, emailVerificationToken
- timestamps (created_at, updated_at, deleted_at)

### Tenant
- id (UUID)
- name, slug (unique)
- siret, address, phone, email
- logoUrl
- defaultVatRate, currency
- timestamps

### Role
- id (UUID)
- name (platform_admin, business_owner, business_admin, accountant, team_member)
- description
- permissions (JSONB)

### UserTenant (association table)
- id (UUID)
- userId, tenantId, roleId
- Unique constraint : (userId, tenantId)

## ðŸŒ Routes API

### Auth (`/api/auth`)
- `POST /register` - US-001 : Inscription
- `POST /login` - US-002 : Connexion
- `POST /forgot-password` - US-003 : Demande réinitialisation
- `POST /reset-password` - US-003 : Réinitialisation
- `GET /verify-email/:token` - US-001 : Validation email

### Tenants (`/api/tenants`)
- `POST /` - US-004 : Créer tenant (admin only)
- `GET /` - Liste tenants (admin only)
- `GET /profile` - US-005 : Profil tenant actuel
- `PUT /profile` - US-005 : Mise à jour profil

### Users (`/api/users`)
- `GET /` - Liste utilisateurs du tenant
- `PUT /:id/role` - US-007 : Changer le rôle

### Invitations (`/api/invitations`)
- `POST /` - US-006 : Créer invitation
- `GET /` - Liste invitations en attente
- `DELETE /:id` - Annuler invitation
- `POST /:id/resend` - Renvoyer invitation
- `GET /verify/:token` - US-008 : Vérifier token
- `POST /accept/:token` - US-008 : Accepter invitation

### Clients (`/api/clients`)
- `GET /stats` - KPI portefeuille client
- `GET /` - Liste et recherche clients
- `GET /:id` - DÃ©tail client
- `POST /` - CrÃ©ation client
- `PUT /:id` - Mise Ã  jour client
- `DELETE /:id` - Suppression client (si aucune facture liÃ©e)

### Factures (`/api/invoices`)
- `GET /stats` - KPI facturation et recouvrement
- `GET /` - Liste des factures
- `GET /:id` - DÃ©tail facture + lignes
- `POST /` - CrÃ©ation facture
- `PATCH /:id/status` - Changement de statut mÃ©tier
- `DELETE /:id` - Suppression d'une facture brouillon

### DÃ©penses (`/api/expenses`)
- `GET /stats` - KPI dÃ©penses
- `GET /by-category` - RÃ©partition par catÃ©gorie
- `GET /categories` - CatÃ©gories de dÃ©penses
- `POST /categories` - CrÃ©ation catÃ©gorie personnalisÃ©e
- `GET /` - Liste des dÃ©penses
- `GET /:id` - DÃ©tail dÃ©pense
- `POST /` - CrÃ©ation dÃ©pense
- `PUT /:id` - Mise Ã  jour dÃ©pense
- `PATCH /:id/status` - Validation / rejet
- `DELETE /:id` - Suppression dÃ©pense

### Risques IA (`/api/risk`)
- `POST /analyze` - Lancer l'analyse de risques
- `GET /score` - Score de risque consolidÃ©
- `GET /alerts` - Alertes actives
- `PATCH /alerts/:id/read` - Marquer une alerte comme lue
- `PATCH /alerts/:id/dismiss` - Masquer une alerte
- `GET /kpis` - KPI financiers consolidÃ©s
- `GET /trend` - Tendance revenus / dÃ©penses sur 6 mois

## ðŸ” SÃ©curitÃ©

- **Authentification** : JWT (access token 24h, refresh token 30j)
- **Hachage** : bcrypt (salt rounds: 10)
- **Validation** : Joi pour validation des entrÃ©es
- **CORS** : ConfigurÃ© pour frontend Angular
- **Helmet** : SÃ©curisation headers HTTP
- **Rate limiting** : 100 requÃªtes / 15min

## ðŸ§ª Tests

```powershell
npm test              # Lancer les tests
npm run test:watch    # Mode watch
```

## ðŸ“ Scripts disponibles

```powershell
npm run dev           # DÃ©veloppement (nodemon + hot reload)
npm run build         # Compilation TypeScript
npm start             # Production
npm run lint          # ESLint
npm run lint:fix      # Correction auto ESLint
npm test              # Tests Jest
```

## ðŸ› Logs

Les logs sont automatiquement crÃ©Ã©s dans le dossier `logs/` :
- `error.log` : Erreurs uniquement
- `combined.log` : Tous les logs

En dÃ©veloppement, les logs sont aussi affichÃ©s dans la console (colorÃ©s).

## ðŸš€ DÃ©ploiement (future)

- Docker + Docker Compose
- CI/CD GitHub Actions
- HÃ©bergement : Heroku / Railway / AWS
- Base de donnÃ©es : PostgreSQL managÃ© (AWS RDS / Supabase)

## ðŸ“š Technologies

- **Framework** : Express.js 4.x
- **Language** : TypeScript 5.x
- **ORM** : Sequelize 6.x
- **Base de donnÃ©es** : PostgreSQL 14+
- **Authentification** : JWT (jsonwebtoken)
- **Validation** : Joi
- **Logs** : Winston
- **Email** : Nodemailer
- **Tests** : Jest + Supertest

---

**Sprint 1** : Routes et modÃ¨les crÃ©Ã©s, endpoints Ã  implÃ©menter dans les contrÃ´leurs.

