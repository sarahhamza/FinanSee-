# Swiver IA - Sprint 1 : Guide de Démarrage

## 📋 Checklist d'installation

### 1. Prérequis système

- ✅ Node.js 18+ installé
- ✅ PostgreSQL 14+ installé
- ✅ Git configuré
- ⚠️ **Exécution PowerShell** : Exécuter `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` si erreur de scripts

### 2. Configuration PostgreSQL

```powershell
# Ouvrir psql
psql -U postgres

# Créer la base de données
CREATE DATABASE swiver_ia_dev;

# Se connecter à la base
\c swiver_ia_dev

# Vérifier
\l

# Quitter
\q
```

### 3. Installation Backend

```powershell
# Naviguer vers backend
cd backend

# Installer dépendances
npm install

# Copier .env
copy .env.example .env

# Éditer .env avec vos valeurs PostgreSQL
notepad .env
```

**Variables à configurer dans `.env`** :
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=swiver_ia_dev
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
JWT_SECRET=generez_une_cle_aleatoire_forte
SMTP_USER=votre_email@gmail.com
SMTP_PASSWORD=mot_de_passe_application_gmail
```

**Générer JWT_SECRET** :
```powershell
# Option 1 : Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Option 2 : PowerShell
[System.Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

### 4. Lancer le backend

```powershell
# Depuis le dossier backend
npm run dev
```

✅ **Backend opérationnel** : http://localhost:3000  
✅ **Health check** : http://localhost:3000/health

### 5. Installation Frontend

**Ouvrir un nouveau terminal PowerShell**

```powershell
# Revenir à la racine
cd ..

# Naviguer vers frontend
cd frontend

# Installer dépendances
npm install
```

### 6. Lancer le frontend

```powershell
# Depuis le dossier frontend
npm start
```

✅ **Frontend opérationnel** : http://localhost:4200

---

## 🧪 Tests de validation

### Backend

```powershell
# Health check
curl http://localhost:3000/health

# Liste des routes disponibles
curl http://localhost:3000/api/auth/register
# Réponse attendue : 501 (Not Implemented) - Normal, endpoints à implémenter
```

### Frontend

Ouvrir http://localhost:4200 dans le navigateur.
- Page d'accueil visible ✅
- Routes fonctionnelles (login, register) ✅

---

## ⚠️ Résolution des problèmes courants

### Problème 1 : Erreur PowerShell "cannot be loaded because running scripts is disabled"

**Solution** :
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### Problème 2 : PostgreSQL refuse la connexion

**Solutions** :
1. Vérifier que PostgreSQL est démarré :
   ```powershell
   Get-Service postgresql*
   ```

2. Si arrêté, démarrer :
   ```powershell
   Start-Service postgresql-x64-14
   ```

3. Vérifier le port (5432 par défaut) :
   ```powershell
   netstat -an | findstr 5432
   ```

### Problème 3 : `npm install` échoue

**Solutions** :
1. Vider le cache npm :
   ```powershell
   npm cache clean --force
   ```

2. Supprimer node_modules et réinstaller :
   ```powershell
   Remove-Item -Recurse -Force node_modules
   npm install
   ```

### Problème 4 : Port 3000 ou 4200 déjà utilisé

**Solution** :
```powershell
# Voir qui utilise le port
netstat -ano | findstr :3000

# Tuer le processus (remplacer PID)
taskkill /PID <numéro_PID> /F
```

---

## 📂 Structure finale

```
projet-de-dev-2/
├── .github/
│   └── copilot-instructions.md
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── utils/
│   │   └── index.ts
│   ├── .env (à créer)
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   ├── features/
│   │   │   ├── app.component.ts
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── environments/
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.scss
│   ├── angular.json
│   ├── package.json
│   └── README.md
├── docs/
│   ├── SPRINT1_SPECIFICATIONS.md
│   ├── BACKLOG.md
│   ├── USE_CASES_DIAGRAM.md
│   └── DATABASE_SCHEMA.md
└── README.md
```

---

## 🚀 Prochaines étapes (Sprint 1)

### Développement

1. **Backend** :
   - Implémenter contrôleurs d'authentification (US-001, US-002, US-003)
   - Implémenter gestion tenants (US-004, US-005)
   - Implémenter gestion utilisateurs et invitations (US-006, US-007, US-008)
   - Configurer audit logs automatiques (US-009)

2. **Frontend** :
   - Formulaire d'inscription (ReactiveForm + validation)
   - Formulaire de connexion (JWT storage)
   - Interface de réinitialisation mot de passe
   - Dashboard administrateur
   - Gestion des rôles RBAC

3. **Tests** :
   - Tests unitaires backend (Jest)
   - Tests unitaires frontend (Jasmine)
   - Tests d'intégration API

### Documentation

- [ ] API documentation (Swagger/OpenAPI)
- [ ] Guide de contribution (CONTRIBUTING.md)
- [ ] Schémas d'architecture (diagrammes techniques)

---

## 📞 Support

En cas de blocage :
1. Consulter les README dans `backend/` et `frontend/`
2. Vérifier les logs :
   - Backend : console terminal + `backend/logs/`
   - Frontend : console navigateur (F12)
3. Vérifier la configuration `.env`

---

**Sprint 1 initialisé** ✅  
**Durée** : 2 semaines  
**Équipe** : 4 personnes (PO, SM, 2 devs)
