# Spécifications Sprint 1 - Fondations

## 📋 Objectif du Sprint

Mettre en place l'infrastructure de base de la plateforme Swiver IA :
- Authentification sécurisée
- Architecture multi-tenant
- Gestion des utilisateurs et rôles (RBAC)
- Préparation des données pour l'IA future

**Durée** : 2 semaines

## 🎯 User Stories

### US-001 : Inscription utilisateur
**En tant que** visiteur  
**Je veux** créer un compte sur la plateforme  
**Afin de** accéder à l'application

**Points** : 3

**Critères d'acceptation** :
- [ ] Formulaire d'inscription avec email, mot de passe, nom, prénom
- [ ] Validation email obligatoire (format)
- [ ] Validation mot de passe (min 8 caractères, 1 majuscule, 1 chiffre, 1 caractère spécial)
- [ ] Envoi d'un email de confirmation avec lien de validation
- [ ] Impossible de se connecter avant validation email
- [ ] Message de succès après inscription
- [ ] Gestion des erreurs (email déjà utilisé, etc.)

**Tâches techniques** :
- [ ] Endpoint POST /api/auth/register
- [ ] Hachage mot de passe avec bcrypt (salt rounds: 10)
- [ ] Génération token de validation (UUID)
- [ ] Stockage utilisateur en base (table users)
- [ ] Service d'envoi d'email (SMTP ou service cloud)
- [ ] Page Angular de formulaire d'inscription
- [ ] Validation frontend (reactive forms)

---

### US-002 : Connexion sécurisée
**En tant qu'** utilisateur  
**Je veux** me connecter de manière sécurisée  
**Afin de** retrouver mon espace de travail

**Points** : 2

**Critères d'acceptation** :
- [ ] Formulaire de connexion (email + mot de passe)
- [ ] Authentification via JWT
- [ ] Token valide pendant 24h
- [ ] Redirection vers dashboard après connexion réussie
- [ ] Message d'erreur si identifiants incorrects
- [ ] Impossibilité de se connecter si compte non validé
- [ ] Persistance de la session (localStorage)

**Tâches techniques** :
- [ ] Endpoint POST /api/auth/login
- [ ] Vérification email validé
- [ ] Comparaison mot de passe (bcrypt.compare)
- [ ] Génération JWT (access token + refresh token)
- [ ] Middleware d'authentification pour routes protégées
- [ ] Page Angular de connexion
- [ ] Service AuthService (gestion token)
- [ ] Guard Angular pour routes protégées

---

### US-003 : Réinitialisation mot de passe
**En tant qu'** utilisateur  
**Je veux** réinitialiser mon mot de passe  
**Afin de** retrouver l'accès à mon compte en cas d'oubli

**Points** : 2

**Critères d'acceptation** :
- [ ] Lien "Mot de passe oublié ?" sur page de connexion
- [ ] Formulaire de demande (email uniquement)
- [ ] Email envoyé avec lien de réinitialisation (valide 1h)
- [ ] Page de nouveau mot de passe accessible uniquement via lien valide
- [ ] Validation du nouveau mot de passe (mêmes règles qu'inscription)
- [ ] Invalidation de tous les tokens JWT existants après changement
- [ ] Message de confirmation après succès

**Tâches techniques** :
- [ ] Endpoint POST /api/auth/forgot-password
- [ ] Génération token réinitialisation (UUID + expiration)
- [ ] Stockage token en base (table password_reset_tokens)
- [ ] Endpoint POST /api/auth/reset-password
- [ ] Validation token et expiration
- [ ] Mise à jour mot de passe
- [ ] Invalidation du token utilisé
- [ ] Pages Angular (demande + réinitialisation)

---

### US-004 : Création tenant (entreprise)
**En tant que** Platform Administrator  
**Je veux** créer un nouveau tenant (entreprise)  
**Afin de** provisionner un espace pour un client

**Points** : 5

**Critères d'acceptation** :
- [ ] Interface d'administration dédiée (route /admin)
- [ ] Formulaire de création tenant (nom entreprise, domaine unique)
- [ ] Isolation automatique des données par tenant_id
- [ ] Génération automatique d'un identifiant unique (UUID)
- [ ] Attribution automatique du rôle "Business Owner" au premier utilisateur
- [ ] Vérification unicité du domaine (slug)
- [ ] Notification email au nouveau Business Owner

**Tâches techniques** :
- [ ] Table tenants (id, name, slug, created_at, updated_at)
- [ ] Middleware tenant_id injection dans toutes les requêtes
- [ ] Endpoint POST /api/admin/tenants (accessible uniquement Platform Admin)
- [ ] Endpoint GET /api/admin/tenants (liste)
- [ ] Association user ↔ tenant via table user_tenants
- [ ] Vérification du rôle Platform Admin (decorator/guard)
- [ ] Page Angular d'administration tenants
- [ ] Guard AdminGuard

---

### US-005 : Configuration entreprise
**En tant que** Business Owner  
**Je veux** configurer les informations de mon entreprise  
**Afin de** personnaliser mon espace

**Points** : 3

**Critères d'acceptation** :
- [ ] Formulaire complet (nom, SIRET, adresse, téléphone, email, logo)
- [ ] Validation SIRET (14 chiffres, format français)
- [ ] Upload logo (formats acceptés : PNG, JPG, SVG, max 2MB)
- [ ] Prévisualisation du logo avant enregistrement
- [ ] Sauvegarde automatique
- [ ] Affichage du logo dans la barre de navigation
- [ ] Paramètres fiscaux (taux TVA par défaut, devise EUR)

**Tâches techniques** :
- [ ] Endpoint GET /api/tenants/profile
- [ ] Endpoint PUT /api/tenants/profile
- [ ] Validation SIRET côté backend
- [ ] Stockage fichiers (local ou cloud S3/Azure Blob)
- [ ] Champs supplémentaires dans table tenants
- [ ] Page Angular de configuration entreprise
- [ ] Service de validation SIRET (regex + algorithme Luhn)
- [ ] Composant Angular upload image

---

### US-006 : Invitation membres
**En tant que** Business Administrator  
**Je veux** inviter des membres à rejoindre mon entreprise  
**Afin de** constituer mon équipe

**Points** : 3

**Critères d'acceptation** :
- [ ] Formulaire d'invitation (email + rôle présélectionné)
- [ ] Envoi email avec lien unique d'invitation (valide 7 jours)
- [ ] Invitation visible dans liste "Invitations en attente"
- [ ] Possibilité de renvoyer ou annuler une invitation
- [ ] Invitation automatiquement invalidée après acceptation
- [ ] Notification email au Admin quand invitation acceptée

**Tâches techniques** :
- [ ] Table invitations (id, tenant_id, email, role, token, expires_at, status)
- [ ] Endpoint POST /api/invitations
- [ ] Génération token unique (UUID)
- [ ] Endpoint GET /api/invitations (liste pour le tenant)
- [ ] Endpoint DELETE /api/invitations/:id (annuler)
- [ ] Endpoint POST /api/invitations/:id/resend
- [ ] Page Angular gestion invitations
- [ ] Service EmailService (templates HTML)

---

### US-007 : Attribution des rôles (RBAC)
**En tant que** Business Administrator  
**Je veux** attribuer des rôles (Owner, Admin, Accountant, Member)  
**Afin de** contrôler les accès

**Points** : 5

**Critères d'acceptation** :
- [ ] Interface de gestion des rôles (liste utilisateurs + dropdown rôles)
- [ ] 5 rôles prédéfinis : Platform Admin, Business Owner, Business Admin, Accountant, Team Member
- [ ] Permissions associées à chaque rôle (lecture, écriture, suppression)
- [ ] Impossible de modifier son propre rôle
- [ ] Au moins 1 Business Owner obligatoire par tenant
- [ ] Changement de rôle visible immédiatement sans reconnexion
- [ ] Historique des changements de rôles (audit log)

**Tâches techniques** :
- [ ] Table roles (id, name, description, permissions JSON)
- [ ] Table user_tenants (user_id, tenant_id, role_id)
- [ ] Seed data : insérer les 5 rôles par défaut
- [ ] Endpoint PUT /api/users/:id/role
- [ ] Middleware de vérification permissions
- [ ] Decorators @RequireRole, @RequirePermission
- [ ] Page Angular gestion utilisateurs + rôles
- [ ] Service PermissionService (vérification côté frontend)
- [ ] Directive structurelle *hasPermission

---

### US-008 : Acceptation invitation
**En tant que** membre invité  
**Je veux** accepter ou refuser une invitation  
**Afin de** rejoindre l'espace de travail

**Points** : 2

**Critères d'acceptation** :
- [ ] Page d'acceptation accessible via lien unique
- [ ] Affichage du nom de l'entreprise et du rôle proposé
- [ ] Boutons "Accepter" et "Refuser"
- [ ] Si acceptation : création compte (si nouveau) ou association tenant existant
- [ ] Redirection vers dashboard après acceptation
- [ ] Message d'erreur si lien expiré ou invalide
- [ ] Invitation marquée comme "acceptée" ou "refusée"

**Tâches techniques** :
- [ ] Endpoint GET /api/invitations/verify/:token
- [ ] Endpoint POST /api/invitations/accept/:token
- [ ] Logique : si user existe → associer tenant, sinon → créer user
- [ ] Mise à jour status invitation
- [ ] Page Angular d'acceptation invitation
- [ ] Gestion état invitation (pending, accepted, rejected, expired)

---

### US-009 : Historisation automatique (préparation IA)
**En tant que** Système  
**Je veux** que toutes les actions soient horodatées et historisées  
**Afin de** préparer les futurs modèles IA

**Points** : 5

**Critères d'acceptation** :
- [ ] Timestamp automatique sur toute création (created_at)
- [ ] Timestamp automatique sur toute modification (updated_at)
- [ ] Soft delete (deleted_at) au lieu de suppression physique
- [ ] Audit log pour actions critiques (changement rôle, création tenant, etc.)
- [ ] Stockage de l'utilisateur ayant effectué l'action (created_by, updated_by)
- [ ] Format timestamp : ISO 8601 (UTC)

**Tâches techniques** :
- [ ] Migration : ajouter created_at, updated_at, deleted_at à toutes les tables
- [ ] Middleware automatique updated_at (trigger ou ORM hook)
- [ ] Table audit_logs (id, user_id, tenant_id, action, entity, entity_id, changes, timestamp)
- [ ] Decorator @AuditLog pour actions critiques
- [ ] Service AuditService
- [ ] Index sur colonnes de timestamp
- [ ] Configuration timezone UTC PostgreSQL

---

## 🗄️ Modèle de données (ERD)

### Tables principales

#### users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  email_verification_token VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);
```

#### tenants
```sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  siret VARCHAR(14),
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  logo_url TEXT,
  default_vat_rate DECIMAL(5,2) DEFAULT 20.00,
  currency VARCHAR(3) DEFAULT 'EUR',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);
```

#### roles
```sql
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  permissions JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### user_tenants
```sql
CREATE TABLE user_tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  role_id UUID REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, tenant_id)
);
```

#### invitations
```sql
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  role_id UUID REFERENCES roles(id),
  token VARCHAR(255) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, rejected, expired
  expires_at TIMESTAMP NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### audit_logs
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  tenant_id UUID REFERENCES tenants(id),
  action VARCHAR(50) NOT NULL, -- CREATE, UPDATE, DELETE, LOGIN, etc.
  entity VARCHAR(100) NOT NULL, -- users, tenants, invoices, etc.
  entity_id UUID,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

#### password_reset_tokens
```sql
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔐 Rôles et Permissions (RBAC)

### Définition des rôles

| Rôle | Clé | Permissions |
|------|-----|-------------|
| Platform Administrator | `platform_admin` | Gestion globale tenants, accès admin panel |
| Business Owner | `business_owner` | Toutes permissions du tenant, gestion admins |
| Business Administrator | `business_admin` | Gestion users, invitations, configuration entreprise |
| Accountant | `accountant` | Facturation, dépenses, clients, reporting (sprint 2+) |
| Team Member | `team_member` | Saisie dépenses, consultation limitée (sprint 4+) |

### Matrice de permissions

| Action | Platform Admin | Business Owner | Business Admin | Accountant | Team Member |
|--------|----------------|----------------|----------------|------------|-------------|
| Créer tenant | ✅ | ❌ | ❌ | ❌ | ❌ |
| Configurer entreprise | ✅ | ✅ | ✅ | ❌ | ❌ |
| Inviter utilisateurs | ✅ | ✅ | ✅ | ❌ | ❌ |
| Attribuer rôles | ✅ | ✅ | ✅ | ❌ | ❌ |
| Supprimer utilisateurs | ✅ | ✅ | ✅ | ❌ | ❌ |
| Voir audit logs | ✅ | ✅ | ❌ | ❌ | ❌ |

---

## 🧪 Critères de Définition de Fini (DoD)

- [ ] Code développé et testé (unitaires + intégration)
- [ ] Coverage tests ≥ 70%
- [ ] Documentation API (Swagger/OpenAPI)
- [ ] Revue de code effectuée
- [ ] Migration BDD testée
- [ ] Déployé en environnement de développement
- [ ] Démonstration fonctionnelle au Product Owner
- [ ] Aucun bug bloquant

---

## 📊 Estimation et Vélocité

**Total Story Points Sprint 1** : 30 points

- US-001 : 3 points
- US-002 : 2 points
- US-003 : 2 points
- US-004 : 5 points
- US-005 : 3 points
- US-006 : 3 points
- US-007 : 5 points
- US-008 : 2 points
- US-009 : 5 points

**Capacité estimée** : 30 points sur 2 semaines (équipe de 4 personnes)

---

## 🚀 Dépendances techniques

### Backend
- Node.js 18+
- Express.js 4.x
- TypeScript 5.x
- PostgreSQL 14+
- Sequelize ORM / TypeORM (à définir)
- bcrypt (hachage)
- jsonwebtoken (JWT)
- Joi / Zod (validation)
- Nodemailer (emails)
- Winston (logs)
- Jest (tests)

### Frontend
- Angular 17+
- TypeScript 5.x
- Angular Material / PrimeNG (UI)
- RxJS
- NgRx (state management - optionnel)
- Jasmine + Karma (tests)

### DevOps
- Docker (conteneurisation)
- GitHub Actions (CI/CD)
- ESLint + Prettier
- Husky (pre-commit hooks)

---

## 📅 Planning Sprint 1

### Semaine 1
- **Jour 1-2** : Configuration environnement + BDD + US-001, US-002
- **Jour 3-4** : US-003, US-004
- **Jour 5** : Refinement + US-005

### Semaine 2
- **Jour 6-7** : US-006, US-007
- **Jour 8** : US-008, US-009
- **Jour 9** : Tests, corrections, documentation
- **Jour 10** : Sprint Review + Retrospective

---

## ✅ Checklist de démarrage

- [ ] Environnement de développement configuré
- [ ] PostgreSQL installé et base créée
- [ ] Backend initialisé (Express + TypeScript)
- [ ] Frontend initialisé (Angular)
- [ ] Git configuré + branches (main, develop)
- [ ] Variables d'environnement configurées (.env)
- [ ] Premier commit + push
- [ ] Tous les membres de l'équipe ont accès au repo
- [ ] Sprint Planning réalisé
- [ ] Tâches assignées

---

**Date de début** : À définir  
**Date de fin** : Sprint 1 (2 semaines)  
**Product Owner** : Chef de projet  
**Scrum Master** : Développeur 1
