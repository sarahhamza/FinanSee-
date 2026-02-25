# Schéma de Base de Données - Multi-tenant# Schéma Base de Données - Swiver IA (Sprint 1)



























































































































































































































































































































































































































































**Base de données** : PostgreSQL 14+**ORM** : Sequelize (TypeScript)  **Schéma validé pour Sprint 1** ✅  ---- Table `ai_anomalies` (anomalies détectées)- Table `ai_predictions` (cache prédictions)### Sprint 5 : IA- Table `expense_categories`- Table `expenses`### Sprint 4 : Dépenses- Table `invoice_items`- Table `invoices`- Table `clients`### Sprint 2 : Clients & Factures## 🔄 Évolution future (Sprints 2-6)---```ORDER BY al.timestamp DESC;  AND al.timestamp > NOW() - INTERVAL '24 hours'WHERE al.tenant_id = 'tenant-uuid'LEFT JOIN users u ON u.id = al.user_idFROM audit_logs alSELECT al.*, u.email as user_email```sql### Audit logs d'un tenant (dernières 24h)```  AND i.expires_at > NOW();  AND i.status = 'pending'WHERE i.tenant_id = 'tenant-uuid'INNER JOIN roles r ON r.id = i.role_idFROM invitations iSELECT i.*, r.name as role_name```sql### Invitations en attente d'un tenant```  AND u.deleted_at IS NULL;WHERE ut.tenant_id = 'tenant-uuid'INNER JOIN roles r ON r.id = ut.role_idINNER JOIN user_tenants ut ON ut.user_id = u.idFROM users uSELECT u.*, r.name as role_name```sql### Obtenir tous les membres d'un tenant```  AND t.deleted_at IS NULL;WHERE ut.user_id = 'user-uuid'INNER JOIN roles r ON r.id = ut.role_idINNER JOIN user_tenants ut ON ut.tenant_id = t.idFROM tenants tSELECT t.*, r.name as role_name```sql### Obtenir tous les tenants d'un utilisateur## 📊 Requêtes SQL utiles---```INSERT INTO roles (...) VALUES (...);-- 8. Seed rolesCREATE TABLE audit_logs (...);-- 7. Create audit_logs tableCREATE TABLE password_reset_tokens (...);-- 6. Create password_reset_tokens tableCREATE TABLE invitations (...);-- 5. Create invitations tableCREATE TABLE user_tenants (...);-- 4. Create user_tenants tableCREATE TABLE tenants (...);-- 3. Create tenants tableCREATE TABLE users (...);-- 2. Create users tableCREATE TABLE roles (...);-- 1. Create roles table-- À exécuter avec node-pg-migrate ou Sequelize CLI-- Migration 001: Create initial tables```sql### Sprint 1 - Migration initiale## 🚀 Migrations (à créer)---- Queries doivent filtrer `WHERE deleted_at IS NULL`- Colonne `deleted_at` (NULL par défaut)Tables concernées : `users`, `tenants`### Soft Delete- NOT NULL sur colonnes critiques- CHECK constraints (status invitations)- UNIQUE constraints (email, slug, token)- Foreign keys avec `ON DELETE CASCADE` (sauf rôles)### Contraintes- **audit_logs** : user_id, tenant_id, action, entity, timestamp- **password_reset_tokens** : token, user_id- **invitations** : token, email, status, expires_at- **user_tenants** : user_id, tenant_id, role_id- **roles** : name- **tenants** : slug- **users** : email, email_verified### Index créés## 🔐 Sécurité et Performance---```}  "after": {"role_id": "uuid-business-admin"}  "before": {"role_id": "uuid-accountant"},{```json**Exemple de changements (JSONB)** :- `ROLE_CHANGED`, `INVITATION_SENT`- `LOGIN`, `LOGOUT`, `PASSWORD_RESET`- `CREATE`, `UPDATE`, `DELETE`**Actions typiques** :```CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);CREATE INDEX idx_audit_logs_entity ON audit_logs(entity);CREATE INDEX idx_audit_logs_action ON audit_logs(action);CREATE INDEX idx_audit_logs_tenant_id ON audit_logs(tenant_id);CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id););  timestamp TIMESTAMP DEFAULT NOW()  user_agent TEXT,  ip_address INET,  changes JSONB,  entity_id UUID,  entity VARCHAR(100) NOT NULL,  action VARCHAR(50) NOT NULL,  tenant_id UUID REFERENCES tenants(id),  user_id UUID REFERENCES users(id),  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE audit_logs (```sql**Description** : Historisation de toutes les actions (US-009)### 7. audit_logs---- Flag `used` pour invalider après utilisation- Expiration 1 heure- Token unique (UUID)**Contraintes** :```CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token););  created_at TIMESTAMP DEFAULT NOW()  used BOOLEAN DEFAULT FALSE,  expires_at TIMESTAMP NOT NULL,  token VARCHAR(255) UNIQUE NOT NULL,  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE password_reset_tokens (```sql**Description** : Tokens de réinitialisation de mot de passe### 6. password_reset_tokens---- Expiration automatique après 7 jours- Statut : pending, accepted, rejected, expired- Token unique (UUID)**Contraintes** :```CREATE INDEX idx_invitations_expires_at ON invitations(expires_at);CREATE INDEX idx_invitations_status ON invitations(status);CREATE INDEX idx_invitations_email ON invitations(email);CREATE INDEX idx_invitations_token ON invitations(token););  CHECK (status IN ('pending', 'accepted', 'rejected', 'expired'))  updated_at TIMESTAMP DEFAULT NOW(),  created_at TIMESTAMP DEFAULT NOW(),  created_by UUID REFERENCES users(id),  expires_at TIMESTAMP NOT NULL,  status VARCHAR(20) DEFAULT 'pending',  token VARCHAR(255) UNIQUE NOT NULL,  role_id UUID NOT NULL REFERENCES roles(id),  email VARCHAR(255) NOT NULL,  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE invitations (```sql**Description** : Gestion des invitations de nouveaux membres### 5. invitations---- Suppression en cascade si user ou tenant supprimé- Un utilisateur ne peut être lié qu'une fois à un tenant (UNIQUE)**Contraintes** :```CREATE INDEX idx_user_tenants_role_id ON user_tenants(role_id);CREATE INDEX idx_user_tenants_tenant_id ON user_tenants(tenant_id);CREATE INDEX idx_user_tenants_user_id ON user_tenants(user_id););  UNIQUE(user_id, tenant_id)  updated_at TIMESTAMP DEFAULT NOW(),  created_at TIMESTAMP DEFAULT NOW(),  role_id UUID NOT NULL REFERENCES roles(id),  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE user_tenants (```sql**Description** : Table de liaison N-N entre users et tenants (avec rôle)### 4. user_tenants---```  '{"expenses": {"create": true, "read": true}}'::jsonb);('team_member', 'Membre de l''équipe',   '{"invoices": {"create": true, "read": true, "update": true}, "expenses": {"read": true}}'::jsonb),('accountant', 'Comptable',   '{"users": {"create": true, "read": true, "update": true}}'::jsonb),('business_admin', 'Administrateur métier',   '{"tenants": {"read": true, "update": true}, "users": {"create": true, "read": true, "update": true, "delete": true}}'::jsonb),('business_owner', 'Propriétaire de l''entreprise',   '{"tenants": {"create": true, "read": true, "update": true, "delete": true}}'::jsonb),('platform_admin', 'Administrateur technique de la plateforme', INSERT INTO roles (name, description, permissions) VALUES```sql**Rôles par défaut (seed data)** :```CREATE INDEX idx_roles_name ON roles(name););  created_at TIMESTAMP DEFAULT NOW()  permissions JSONB DEFAULT '{}',  description TEXT,  name VARCHAR(50) UNIQUE NOT NULL,  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE roles (```sql**Description** : Définition des rôles RBAC### 3. roles---- Soft delete- SIRET validé (14 chiffres)- Slug unique (utilisé dans URLs si besoin)**Contraintes** :```CREATE INDEX idx_tenants_slug ON tenants(slug););  deleted_at TIMESTAMP  updated_at TIMESTAMP DEFAULT NOW(),  created_at TIMESTAMP DEFAULT NOW(),  currency VARCHAR(3) DEFAULT 'EUR',  default_vat_rate DECIMAL(5,2) DEFAULT 20.00,  logo_url TEXT,  email VARCHAR(255),  phone VARCHAR(20),  address TEXT,  siret VARCHAR(14),  slug VARCHAR(100) UNIQUE NOT NULL,  name VARCHAR(255) NOT NULL,  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE tenants (```sql**Description** : Représente chaque entreprise (espace isolé)### 2. tenants---- Soft delete (deleted_at)- Password hasché avec bcrypt (10 rounds)- Email unique (pour éviter doublons)**Contraintes** :```CREATE INDEX idx_users_email_verified ON users(email_verified);CREATE INDEX idx_users_email ON users(email););  deleted_at TIMESTAMP  updated_at TIMESTAMP DEFAULT NOW(),  created_at TIMESTAMP DEFAULT NOW(),  email_verification_token VARCHAR(255),  email_verified BOOLEAN DEFAULT FALSE,  last_name VARCHAR(100) NOT NULL,  first_name VARCHAR(100) NOT NULL,  password_hash VARCHAR(255) NOT NULL,  email VARCHAR(255) UNIQUE NOT NULL,  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),CREATE TABLE users (```sql**Description** : Stockage des comptes utilisateurs### 1. users## 📋 Tables détaillées---```    }        timestamp timestamp        text user_agent        inet ip_address        jsonb changes "JSON diff of changes"        uuid entity_id        varchar entity "users, tenants, invoices, etc."        varchar action "CREATE, UPDATE, DELETE, LOGIN, etc."        uuid tenant_id FK        uuid user_id FK        uuid id PK    audit_logs {    }        timestamp created_at        boolean used        timestamp expires_at        varchar token UK "UUID token"        uuid user_id FK        uuid id PK    password_reset_tokens {    }        timestamp updated_at        timestamp created_at        uuid created_by FK        timestamp expires_at        varchar status "pending, accepted, rejected, expired"        varchar token UK "UUID token"        uuid role_id FK        varchar email        uuid tenant_id FK        uuid id PK    invitations {    }        timestamp updated_at        timestamp created_at        uuid role_id FK        uuid tenant_id FK        uuid user_id FK        uuid id PK    user_tenants {    }        timestamp created_at        jsonb permissions "JSON permissions"        text description        varchar name UK "platform_admin, business_owner, etc."        uuid id PK    roles {    }        timestamp deleted_at "Soft delete"        timestamp updated_at        timestamp created_at        varchar currency "Default: EUR"        decimal default_vat_rate "Default: 20.00"        text logo_url        varchar email        varchar phone        text address        varchar siret "14 digits"        varchar slug UK "Unique, indexed"        varchar name        uuid id PK    tenants {    }        timestamp deleted_at "Soft delete"        timestamp updated_at        timestamp created_at        varchar email_verification_token        boolean email_verified        varchar last_name        varchar first_name        varchar password_hash        varchar email UK "Unique, indexed"        uuid id PK    users {    tenants ||--o{ audit_logs : "within"    users ||--o{ audit_logs : "performs"    users ||--o{ invitations : "created by"    roles ||--o{ invitations : "for role"    tenants ||--o{ invitations : "creates"    users ||--o{ password_reset_tokens : "has"    roles ||--o{ user_tenants : "assigned to"    tenants ||--o{ user_tenants : "has"    users ||--o{ user_tenants : "belongs to"erDiagram```mermaid## 📊 Diagramme ERD (Entity-Relationship Diagram)---- Un middleware vérifie automatiquement le `tenant_id` sur chaque requête- Les utilisateurs peuvent appartenir à plusieurs tenants- Toutes les données métier sont isolées par `tenant_id`L'application utilise une architecture **multi-tenant avec isolation par tenant_id** :## 🗄️ Architecture Multi-tenant
## 🗄️ Architecture Multi-tenant

Toutes les tables métier incluent `tenant_id` pour l'isolation des données.

---

## 📊 Diagramme ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    USERS ||--o{ USER_TENANTS : has
    TENANTS ||--o{ USER_TENANTS : contains
    ROLES ||--o{ USER_TENANTS : defines
    TENANTS ||--o{ INVITATIONS : sends
    ROLES ||--o{ INVITATIONS : specifies
    USERS ||--o{ AUDIT_LOGS : creates
    TENANTS ||--o{ AUDIT_LOGS : owns
    USERS ||--o{ PASSWORD_RESET_TOKENS : requests

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        boolean email_verified
        varchar email_verification_token
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    TENANTS {
        uuid id PK
        varchar name
        varchar slug UK
        varchar siret
        text address
        varchar phone
        varchar email
        text logo_url
        decimal default_vat_rate
        varchar currency
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    ROLES {
        uuid id PK
        varchar name UK
        text description
        jsonb permissions
        timestamp created_at
    }

    USER_TENANTS {
        uuid id PK
        uuid user_id FK
        uuid tenant_id FK
        uuid role_id FK
        timestamp created_at
        timestamp updated_at
    }

    INVITATIONS {
        uuid id PK
        uuid tenant_id FK
        varchar email
        uuid role_id FK
        varchar token UK
        varchar status
        timestamp expires_at
        uuid created_by FK
        timestamp created_at
        timestamp updated_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        uuid tenant_id FK
        varchar action
        varchar entity
        uuid entity_id
        jsonb changes
        inet ip_address
        text user_agent
        timestamp timestamp
    }

    PASSWORD_RESET_TOKENS {
        uuid id PK
        uuid user_id FK
        varchar token UK
        timestamp expires_at
        boolean used
        timestamp created_at
    }
```

---

## 📝 Scripts SQL de création

### 1. Table `users`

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

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_email_verification_token ON users(email_verification_token);
```

### 2. Table `tenants`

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
    deleted_at TIMESTAMP,
    CONSTRAINT check_siret_length CHECK (siret IS NULL OR LENGTH(siret) = 14)
);

CREATE UNIQUE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_siret ON tenants(siret);
```

### 3. Table `roles`

```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Seed data : insertion des 5 rôles par défaut
INSERT INTO roles (name, description, permissions) VALUES
('platform_admin', 'Administrateur technique de la plateforme', 
 '{"manage_tenants": true, "manage_all_users": true, "view_audit_logs": true}'),
('business_owner', 'Chef d''entreprise / Dirigeant', 
 '{"manage_tenant": true, "manage_users": true, "manage_roles": true, "view_all": true}'),
('business_admin', 'Gestionnaire interne', 
 '{"manage_users": true, "manage_invitations": true, "configure_tenant": true}'),
('accountant', 'Comptable / Expert-comptable', 
 '{"manage_invoices": true, "manage_expenses": true, "view_reports": true}'),
('team_member', 'Collaborateur / Employé', 
 '{"create_expenses": true, "view_clients": true}');

CREATE UNIQUE INDEX idx_roles_name ON roles(name);
```

### 4. Table `user_tenants` (association)

```sql
CREATE TABLE user_tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT unique_user_tenant UNIQUE(user_id, tenant_id)
);

CREATE INDEX idx_user_tenants_user_id ON user_tenants(user_id);
CREATE INDEX idx_user_tenants_tenant_id ON user_tenants(tenant_id);
CREATE INDEX idx_user_tenants_role_id ON user_tenants(role_id);
```

### 5. Table `invitations`

```sql
CREATE TABLE invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    role_id UUID NOT NULL REFERENCES roles(id),
    token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    expires_at TIMESTAMP NOT NULL,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT check_invitation_status CHECK (status IN ('pending', 'accepted', 'rejected', 'expired'))
);

CREATE INDEX idx_invitations_tenant_id ON invitations(tenant_id);
CREATE INDEX idx_invitations_email ON invitations(email);
CREATE UNIQUE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_status ON invitations(status);
CREATE INDEX idx_invitations_expires_at ON invitations(expires_at);
```

### 6. Table `audit_logs` (US-009)

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity VARCHAR(100) NOT NULL,
    entity_id UUID,
    changes JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity, entity_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
```

### 7. Table `password_reset_tokens`

```sql
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_expires_at ON password_reset_tokens(expires_at);
```

---

## 🔐 Triggers et Fonctions PostgreSQL

### Trigger : Mise à jour automatique de `updated_at`

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_tenants_updated_at BEFORE UPDATE ON user_tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invitations_updated_at BEFORE UPDATE ON invitations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Trigger : Audit automatique (US-009)

```sql
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (user_id, tenant_id, action, entity, entity_id, changes)
        VALUES (
            NULLIF(current_setting('app.current_user_id', TRUE), '')::UUID,
            NULLIF(current_setting('app.current_tenant_id', TRUE), '')::UUID,
            'CREATE',
            TG_TABLE_NAME,
            NEW.id,
            to_jsonb(NEW)
        );
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (user_id, tenant_id, action, entity, entity_id, changes)
        VALUES (
            NULLIF(current_setting('app.current_user_id', TRUE), '')::UUID,
            NULLIF(current_setting('app.current_tenant_id', TRUE), '')::UUID,
            'UPDATE',
            TG_TABLE_NAME,
            NEW.id,
            jsonb_build_object('old', to_jsonb(OLD), 'new', to_jsonb(NEW))
        );
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (user_id, tenant_id, action, entity, entity_id, changes)
        VALUES (
            NULLIF(current_setting('app.current_user_id', TRUE), '')::UUID,
            NULLIF(current_setting('app.current_tenant_id', TRUE), '')::UUID,
            'DELETE',
            TG_TABLE_NAME,
            OLD.id,
            to_jsonb(OLD)
        );
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Appliquer aux tables sensibles
CREATE TRIGGER audit_users_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_tenants_trigger
    AFTER INSERT OR UPDATE OR DELETE ON tenants
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_user_tenants_trigger
    AFTER INSERT OR UPDATE OR DELETE ON user_tenants
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

---

## 🔍 Index de performance

### Stratégie d'indexation

1. **Primary Keys** : UUID avec index automatique
2. **Foreign Keys** : Index sur toutes les FK pour les jointures
3. **Colonnes de recherche** : email, slug, token
4. **Colonnes de filtre** : status, expires_at, timestamp
5. **Colonnes d'unicité** : email, slug, token

### Index composites (futures optimisations)

```sql
-- Recherche invitations actives par tenant
CREATE INDEX idx_invitations_active ON invitations(tenant_id, status) 
    WHERE status = 'pending' AND expires_at > NOW();

-- Recherche utilisateurs actifs d'un tenant
CREATE INDEX idx_user_tenants_active ON user_tenants(tenant_id, user_id)
    WHERE deleted_at IS NULL;
```

---

## 📈 Volumétrie estimée (1 an)

| Table | Estimation | Croissance |
|-------|------------|------------|
| users | 10,000 | Linéaire |
| tenants | 1,000 | Linéaire |
| roles | 5 | Statique |
| user_tenants | 15,000 | Linéaire (1.5 user/tenant) |
| invitations | 5,000 | Purge régulière (> 1 an) |
| audit_logs | 500,000 | Exponentielle (archivage requis) |
| password_reset_tokens | 1,000 | Purge régulière (> 1 mois) |

**Taille totale estimée** : ~500 MB (1 an de données)

---

## 🔐 Sécurité et bonnes pratiques

### 1. Isolation multi-tenant
- Toutes les requêtes métier incluent `WHERE tenant_id = :current_tenant_id`
- Middleware backend injecte automatiquement `tenant_id`
- Vérification à double niveau (middleware + requête SQL)

### 2. Soft delete
- Utilisation de `deleted_at` au lieu de suppression physique
- Requêtes excluent automatiquement les enregistrements supprimés
- Possibilité de restauration

### 3. Timestamps automatiques
- `created_at` : date de création (immutable)
- `updated_at` : date de dernière modification (trigger auto)
- `deleted_at` : date de suppression logique (paranoid mode)

### 4. Contraintes de données
- `CHECK` constraints (SIRET 14 caractères, statuts valides)
- `NOT NULL` sur colonnes obligatoires
- `UNIQUE` constraints (email, slug, token)
- `DEFAULT` values appropriées

### 5. Gestion des tokens
- Tokens UUID v4 (uniques, non prévisibles)
- Expiration explicite (invitations : 7 jours, reset password : 1h)
- Invalidation après utilisation (`used` flag)

---

## 🚀 Script de migration complet

Voir fichier [`database_migration.sql`](database_migration.sql) pour le script complet de migration.

---

## 📊 Requêtes exemples

### Récupérer un utilisateur avec ses tenants et rôles

```sql
SELECT 
    u.id, u.email, u.first_name, u.last_name,
    t.id AS tenant_id, t.name AS tenant_name,
    r.name AS role_name, r.permissions
FROM users u
JOIN user_tenants ut ON u.id = ut.user_id
JOIN tenants t ON ut.tenant_id = t.id
JOIN roles r ON ut.role_id = r.id
WHERE u.email = 'user@example.com'
AND u.deleted_at IS NULL
AND t.deleted_at IS NULL;
```

### Lister les invitations en attente d'un tenant

```sql
SELECT 
    i.id, i.email, i.expires_at,
    r.name AS role_name,
    u.first_name || ' ' || u.last_name AS invited_by
FROM invitations i
JOIN roles r ON i.role_id = r.id
LEFT JOIN users u ON i.created_by = u.id
WHERE i.tenant_id = :tenant_id
AND i.status = 'pending'
AND i.expires_at > NOW()
ORDER BY i.created_at DESC;
```

### Historique d'audit d'un utilisateur

```sql
SELECT 
    al.action, al.entity, al.entity_id,
    al.changes, al.timestamp,
    t.name AS tenant_name
FROM audit_logs al
LEFT JOIN tenants t ON al.tenant_id = t.id
WHERE al.user_id = :user_id
ORDER BY al.timestamp DESC
LIMIT 50;
```

---

**Version** : 1.0 - Sprint 1  
**Dernière mise à jour** : Février 2026  
**SGBD** : PostgreSQL 14+
