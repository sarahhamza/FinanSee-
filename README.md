FinanSee AI combine la gestion opérationnelle quotidienne et l’analyse prédictive pour aider les entreprises à anticiper les risques.

Fonctionnalités principales :

Authentification sécurisée et gestion des comptes
Gestion multi-tenant (plusieurs entreprises)
Gestion des utilisateurs et rôles (RBAC)
Invitations des membres par email avec envoi d’identifiants
Gestion clients, factures et dépenses
Cockpit de risques financiers et alertes intelligentes

2. Stack technique
Frontend : Angular 17 + TypeScript
Backend : Node.js + Express + TypeScript
Base de données : PostgreSQL
Emails transactionnels : SMTP (Brevo recommandé)

4. Architecture du projet
Projet monorepo :
ProjetDev/
  backend/
  frontend/
  [README.md](http://_vscodecontentref_/0)

6. Prérequis
Node.js 18+
npm
PostgreSQL 14+

7. Installation
Backend :
cd backend
npm install

Frontend :
cd frontend
npm install

6. Configuration
Créer et configurer le fichier .env avec au minimum :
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

7. Lancement en développement
Backend :
npm --prefix backend run dev

Frontend :
npm --prefix frontend start

Accès :

Frontend : http://localhost:4200
Backend API : http://localhost:3000
8. Modules fonctionnels
Authentification :

Inscription
Connexion
Mot de passe oublié / réinitialisation
Gestion d’entreprise :

Création et configuration de tenant
Gestion des utilisateurs
Attribution de rôles
Invitations :

Invitation d’un membre avec prénom, nom, email, rôle
Création compte + mot de passe temporaire
Envoi email d’identifiants
Retour visuel dans l’UI (popup de succès/erreur)
Finance :

Clients
Factures (statuts, suivi)
Dépenses (catégories, validation)
IA / Risques :

Score de risque consolidé
Alertes actives
KPI et tendance financière
9. Scripts utiles
Backend :
npm --prefix backend run dev
npm --prefix backend run build
npm --prefix backend start

Frontend :
npm --prefix frontend start
npm --prefix frontend run build

10. Dépannage SMTP (emails)
Si les emails ne partent pas :

Vérifier SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD
Vérifier que SMTP_USER est le login SMTP Brevo (pas forcément votre email personnel)
Vérifier que EMAIL_FROM est validé dans Brevo
Tester la connexion SMTP via le script backend de test email

11. Sécurité
    
Mots de passe hashés (bcrypt)
Authentification JWT
Isolation stricte multi-tenant
Contrôle d’accès par rôles (RBAC)

