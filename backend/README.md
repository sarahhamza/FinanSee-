# Swiver IA - Backend API

## 🚀 Démarrage rapide

### Prérequis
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

**Option 1 - Mode développement (rapide)** :
```powershell
npm run dev
```
Les tables sont créées automatiquement via `sequelize.sync()`.

**Option 2 - Mode production (migrations)** :
```powershell
# Exécuter les migrations
npm run migrate:up

# Lancer le serveur
npm start
```

📖 **Pour plus de détails sur les migrations, consultez [MIGRATIONS_GUIDE.md](../docs/MIGRATIONS_GUIDE.md)**

### Lancer en développement

```powershell
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

## 📁 Structure du projet

```
backend/
├── src/
│   ├── config/           # Configuration (database, etc.)
│   ├── models/           # Modèles Sequelize (User, Tenant, Role, etc.)
│   ├── routes/           # Routes Express (auth, tenants, users, invitations)
│   ├── middlewares/      # Middlewares (auth, errorHandler, etc.)
│   ├── controllers/      # Contrôleurs (à implémenter Sprint 1)
│   ├── services/         # Services métier (à implémenter Sprint 1)
│   ├── utils/            # Utilitaires (logger, validators, etc.)
│   └── index.ts          # Point d'entrée
├── logs/                 # Logs (auto-créés)
├── uploads/              # Fichiers uploadés (logos)
├── .env                  # Variables d'environnement (non versionné)
├── .env.example          # Template des variables
├── package.json
└── tsconfig.json
```

## 🗄️ Modèles de données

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

## 🌐 Routes API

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
- `GET /:id` - Détail client
- `POST /` - Création client
- `PUT /:id` - Mise à jour client
- `DELETE /:id` - Suppression client (si aucune facture liée)

### Factures (`/api/invoices`)
- `GET /stats` - KPI facturation et recouvrement
- `GET /` - Liste des factures
- `GET /:id` - Détail facture + lignes
- `POST /` - Création facture
- `PATCH /:id/status` - Changement de statut métier
- `DELETE /:id` - Suppression d'une facture brouillon

### Dépenses (`/api/expenses`)
- `GET /stats` - KPI dépenses
- `GET /by-category` - Répartition par catégorie
- `GET /categories` - Catégories de dépenses
- `POST /categories` - Création catégorie personnalisée
- `GET /` - Liste des dépenses
- `GET /:id` - Détail dépense
- `POST /` - Création dépense
- `PUT /:id` - Mise à jour dépense
- `PATCH /:id/status` - Validation / rejet
- `DELETE /:id` - Suppression dépense

### Risques IA (`/api/risk`)
- `POST /analyze` - Lancer l'analyse de risques
- `GET /score` - Score de risque consolidé
- `GET /alerts` - Alertes actives
- `PATCH /alerts/:id/read` - Marquer une alerte comme lue
- `PATCH /alerts/:id/dismiss` - Masquer une alerte
- `GET /kpis` - KPI financiers consolidés
- `GET /trend` - Tendance revenus / dépenses sur 6 mois

## 🔐 Sécurité

- **Authentification** : JWT (access token 24h, refresh token 30j)
- **Hachage** : bcrypt (salt rounds: 10)
- **Validation** : Joi pour validation des entrées
- **CORS** : Configuré pour frontend Angular
- **Helmet** : Sécurisation headers HTTP
- **Rate limiting** : 100 requêtes / 15min

## 🧪 Tests

```powershell
npm test              # Lancer les tests
npm run test:watch    # Mode watch
```

## 📝 Scripts disponibles

```powershell
npm run dev           # Développement (nodemon + hot reload)
npm run build         # Compilation TypeScript
npm start             # Production
npm run lint          # ESLint
npm run lint:fix      # Correction auto ESLint
npm test              # Tests Jest
```

## 🐛 Logs

Les logs sont automatiquement créés dans le dossier `logs/` :
- `error.log` : Erreurs uniquement
- `combined.log` : Tous les logs

En développement, les logs sont aussi affichés dans la console (colorés).

## 🚀 Déploiement (future)

- Docker + Docker Compose
- CI/CD GitHub Actions
- Hébergement : Heroku / Railway / AWS
- Base de données : PostgreSQL managé (AWS RDS / Supabase)

## 📚 Technologies

- **Framework** : Express.js 4.x
- **Language** : TypeScript 5.x
- **ORM** : Sequelize 6.x
- **Base de données** : PostgreSQL 14+
- **Authentification** : JWT (jsonwebtoken)
- **Validation** : Joi
- **Logs** : Winston
- **Email** : Nodemailer
- **Tests** : Jest + Supertest

---

**Sprint 1** : Routes et modèles créés, endpoints à implémenter dans les contrôleurs.
