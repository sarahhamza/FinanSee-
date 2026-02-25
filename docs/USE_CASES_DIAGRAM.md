# Diagramme de Cas d'Utilisation - Sprint 1 (Fondations)

## 🎯 Vue d'ensemble

Ce diagramme présente les cas d'utilisation du Sprint 1, centré sur l'authentification, le multi-tenant et la gestion des utilisateurs avec RBAC.

---

## 📐 Diagramme UML

```mermaid
graph TB
    subgraph "Swiver IA - Sprint 1 : Fondations"
        
        %% Acteurs
        Visitor[👤 Visiteur]
        User[👤 Utilisateur]
        PlatformAdmin[👨‍💼 Platform Admin]
        BusinessOwner[👔 Business Owner]
        BusinessAdmin[👤 Business Admin]
        InvitedMember[📧 Membre Invité]
        System[⚙️ Système]
        
        %% Cas d'utilisation Auth
        subgraph "Module Authentification"
            UC001[US-001: S'inscrire]
            UC002[US-002: Se connecter]
            UC003[US-003: Réinitialiser mot de passe]
        end
        
        %% Cas d'utilisation Multi-tenant
        subgraph "Module Multi-tenant"
            UC004[US-004: Créer un tenant]
            UC005[US-005: Configurer entreprise]
        end
        
        %% Cas d'utilisation Gestion utilisateurs
        subgraph "Module Gestion Utilisateurs"
            UC006[US-006: Inviter membres]
            UC007[US-007: Attribuer rôles RBAC]
            UC008[US-008: Accepter invitation]
        end
        
        %% Cas d'utilisation Système
        subgraph "Module Technique"
            UC009[US-009: Historiser actions]
        end
        
        %% Relations Visiteur
        Visitor --> UC001
        
        %% Relations Utilisateur
        User --> UC002
        User --> UC003
        
        %% Relations Platform Admin
        PlatformAdmin --> UC004
        PlatformAdmin --> UC005
        PlatformAdmin --> UC006
        PlatformAdmin --> UC007
        
        %% Relations Business Owner
        BusinessOwner --> UC005
        BusinessOwner --> UC006
        BusinessOwner --> UC007
        
        %% Relations Business Admin
        BusinessAdmin --> UC006
        BusinessAdmin --> UC007
        
        %% Relations Membre Invité
        InvitedMember --> UC008
        
        %% Relations Système
        System --> UC009
        
        %% Dépendances (extend/include)
        UC001 -.->|extend| UC002
        UC008 -.->|extend| UC002
        UC002 -.->|include| UC009
        UC004 -.->|include| UC009
        UC005 -.->|include| UC009
        UC006 -.->|include| UC009
        UC007 -.->|include| UC009
    end
    
    style UC001 fill:#4CAF50
    style UC002 fill:#4CAF50
    style UC003 fill:#FF9800
    style UC004 fill:#2196F3
    style UC005 fill:#2196F3
    style UC006 fill:#9C27B0
    style UC007 fill:#9C27B0
    style UC008 fill:#9C27B0
    style UC009 fill:#607D8B
```

---

## 📋 Description des Cas d'Utilisation

### 🟢 Module Authentification

#### US-001 : S'inscrire
- **Acteur principal** : Visiteur
- **Préconditions** : Aucune
- **Description** : Le visiteur crée un compte avec email et mot de passe
- **Postconditions** : Compte créé, email de validation envoyé
- **Flux nominal** :
  1. Visiteur remplit formulaire (email, mot de passe, nom, prénom)
  2. Système valide les données
  3. Système crée le compte (statut : non vérifié)
  4. Système envoie email de validation
  5. Visiteur clique sur le lien de validation
  6. Système active le compte

#### US-002 : Se connecter
- **Acteur principal** : Utilisateur
- **Préconditions** : Compte créé et email vérifié
- **Description** : L'utilisateur se connecte avec ses identifiants
- **Postconditions** : Session active, token JWT généré
- **Flux nominal** :
  1. Utilisateur saisit email et mot de passe
  2. Système vérifie les identifiants
  3. Système génère JWT (access + refresh token)
  4. Système redirige vers dashboard
  5. Session active pendant 24h

#### US-003 : Réinitialiser mot de passe
- **Acteur principal** : Utilisateur
- **Préconditions** : Compte existant
- **Description** : L'utilisateur réinitialise son mot de passe oublié
- **Postconditions** : Nouveau mot de passe actif, anciens tokens invalidés
- **Flux nominal** :
  1. Utilisateur clique "Mot de passe oublié"
  2. Utilisateur saisit son email
  3. Système envoie email avec lien (valide 1h)
  4. Utilisateur clique sur le lien
  5. Utilisateur saisit nouveau mot de passe
  6. Système met à jour le mot de passe
  7. Système invalide tous les tokens actifs

---

### 🔵 Module Multi-tenant

#### US-004 : Créer un tenant
- **Acteur principal** : Platform Administrator
- **Préconditions** : Rôle Platform Admin
- **Description** : Création d'un nouvel espace entreprise (tenant)
- **Postconditions** : Tenant créé, isolation des données active
- **Flux nominal** :
  1. Platform Admin accède à l'interface admin
  2. Platform Admin saisit nom entreprise et slug unique
  3. Système vérifie unicité du slug
  4. Système crée le tenant (UUID généré)
  5. Système associe le premier utilisateur comme Business Owner
  6. Système envoie notification email

#### US-005 : Configurer entreprise
- **Acteur principal** : Business Owner / Business Admin
- **Préconditions** : Membre du tenant
- **Description** : Configuration des informations de l'entreprise
- **Postconditions** : Profil entreprise complété
- **Flux nominal** :
  1. Utilisateur accède aux paramètres entreprise
  2. Utilisateur remplit SIRET, adresse, téléphone, email
  3. Utilisateur upload logo (PNG/JPG/SVG, max 2MB)
  4. Système valide SIRET (14 chiffres)
  5. Système sauvegarde les données
  6. Logo affiché dans la navigation

---

### 🟣 Module Gestion Utilisateurs

#### US-006 : Inviter membres
- **Acteur principal** : Business Owner / Business Admin
- **Préconditions** : Membre du tenant avec permission
- **Description** : Invitation de nouveaux membres dans l'entreprise
- **Postconditions** : Invitation créée, email envoyé
- **Flux nominal** :
  1. Utilisateur saisit email et sélectionne rôle
  2. Système génère token unique (UUID)
  3. Système crée invitation (valide 7 jours)
  4. Système envoie email avec lien unique
  5. Invitation visible dans "En attente"

#### US-007 : Attribuer rôles (RBAC)
- **Acteur principal** : Business Owner / Business Admin
- **Préconditions** : Permission de gestion des rôles
- **Description** : Attribution/modification des rôles utilisateurs
- **Postconditions** : Rôle modifié, permissions mises à jour
- **Flux nominal** :
  1. Utilisateur accède à la liste des membres
  2. Utilisateur sélectionne un membre
  3. Utilisateur change le rôle (dropdown)
  4. Système vérifie contraintes (min 1 Owner)
  5. Système met à jour le rôle
  6. Système enregistre dans audit_logs
  7. Permissions appliquées immédiatement

#### US-008 : Accepter invitation
- **Acteur principal** : Membre Invité
- **Préconditions** : Invitation valide reçue
- **Description** : Acceptation ou refus d'une invitation
- **Postconditions** : Membre ajouté au tenant ou invitation refusée
- **Flux nominal** :
  1. Membre clique sur lien dans email
  2. Système vérifie validité du token
  3. Système affiche nom entreprise et rôle
  4. Membre clique "Accepter" ou "Refuser"
  5. Si acceptation :
     - Si compte existe : associer tenant
     - Sinon : créer compte et associer
  6. Système marque invitation (accepted/rejected)
  7. Redirection vers dashboard

---

### ⚙️ Module Technique

#### US-009 : Historiser actions
- **Acteur principal** : Système
- **Préconditions** : Action utilisateur effectuée
- **Description** : Historisation automatique de toutes les actions
- **Postconditions** : Données horodatées, audit log créé
- **Flux nominal** :
  1. Utilisateur effectue une action (CREATE/UPDATE/DELETE)
  2. Système ajoute created_at/updated_at automatiquement
  3. Système enregistre dans audit_logs :
     - user_id, tenant_id
     - action, entity, entity_id
     - changes (JSON diff)
     - ip_address, user_agent
     - timestamp (UTC)
  4. Données disponibles pour analyse IA future

---

## 🔗 Relations entre Cas d'Utilisation

### Relations « Include » (obligatoire)
- Toutes les actions utilisateur **incluent** US-009 (Historisation)
- UC002, UC004, UC005, UC006, UC007 → UC009

### Relations « Extend » (optionnel)
- US-001 (Inscription) **étend** US-002 (Connexion automatique après validation)
- US-008 (Acceptation invitation) **étend** US-002 (Connexion post-acceptation)

---

## 👥 Acteurs et Hiérarchie

```
Platform Administrator (root)
├── Business Owner (tenant)
│   ├── Business Administrator
│   │   ├── Accountant
│   │   │   └── Team Member
│   │   └── Team Member
│   └── Accountant
└── System (automatisé)
```

---

## 🎨 Légende des couleurs

- 🟢 **Vert** : Authentification (public)
- 🟠 **Orange** : Récupération compte
- 🔵 **Bleu** : Multi-tenant (admin)
- 🟣 **Violet** : Gestion utilisateurs (admin)
- ⚫ **Gris** : Système (automatique)

---

## 📊 Matrice Acteurs × Cas d'Utilisation

| Cas d'utilisation | Visiteur | User | Platform Admin | Business Owner | Business Admin | Membre Invité | Système |
|-------------------|----------|------|----------------|----------------|----------------|---------------|---------|
| US-001 : S'inscrire | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| US-002 : Se connecter | ❌ | ✅ | ✅ | ✅ | ✅ | (après acceptation) | ❌ |
| US-003 : Réinitialiser MDP | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| US-004 : Créer tenant | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| US-005 : Configurer entreprise | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| US-006 : Inviter membres | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| US-007 : Attribuer rôles | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| US-008 : Accepter invitation | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| US-009 : Historiser | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 📝 Notes de conception

### Sécurité
- Tous les endpoints API nécessitent authentification (sauf inscription/connexion)
- Vérification du tenant_id dans chaque requête (middleware)
- Rate limiting sur endpoints sensibles (inscription, login, reset password)
- HTTPS obligatoire en production
- Tokens JWT avec expiration (access: 24h, refresh: 30 jours)

### Performance
- Index sur colonnes fréquemment recherchées (email, tenant_id, token)
- Cache Redis pour sessions (optionnel Sprint 2+)
- Pagination sur toutes les listes

### Évolutivité
- Architecture multi-tenant native (isolation par tenant_id)
- Préparation données IA (historisation complète)
- Schéma extensible (colonnes metadata JSONB)

---

**Version** : 1.0 - Sprint 1  
**Dernière mise à jour** : Février 2026  
**Outil de modélisation** : Mermaid (Markdown)
