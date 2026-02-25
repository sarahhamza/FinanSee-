# Swiver IA - Frontend

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- Angular CLI 17+ : `npm install -g @angular/cli`

### Installation

```powershell
cd frontend
npm install
```

### Lancer en développement

```powershell
npm start
```

L'application démarre sur `http://localhost:4200`

## 📁 Structure du projet

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/              # Services, interceptors, guards
│   │   │   ├── services/      # AuthService, TenantService, etc.
│   │   │   ├── interceptors/  # HTTP interceptors (auth)
│   │   │   └── guards/        # Route guards (AuthGuard)
│   │   ├── features/          # Modules fonctionnels
│   │   │   ├── auth/          # Login, Register, ForgotPassword
│   │   │   ├── dashboard/     # Dashboard principal
│   │   │   ├── tenants/       # Gestion entreprises
│   │   │   ├── users/         # Gestion utilisateurs
│   │   │   └── invitations/   # Invitations
│   │   ├── shared/            # Composants réutilisables
│   │   │   ├── components/    # Boutons, cards, etc.
│   │   │   └── directives/    # Directives custom
│   │   ├── app.component.ts   # Composant racine
│   │   ├── app.config.ts      # Configuration app
│   │   └── app.routes.ts      # Routes
│   ├── environments/          # Variables d'env
│   ├── assets/                # Images, fonts
│   ├── styles.scss            # Styles globaux
│   └── index.html
├── angular.json
├── package.json
└── tsconfig.json
```

## 🎨 Architecture Angular 17

### Standalone Components
Tous les composants utilisent la syntaxe standalone (sans NgModule).

```typescript
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {}
```

### Lazy Loading
Les routes utilisent le lazy loading pour optimiser les performances.

```typescript
{
  path: 'login',
  loadComponent: () => import('./features/auth/login/login.component')
    .then(m => m.LoginComponent)
}
```

## 🔐 Authentification

### AuthService
- `register()` - US-001
- `login()` - US-002
- `forgotPassword()` - US-003
- `resetPassword()` - US-003
- `isAuthenticated()`
- `logout()`

### AuthInterceptor
Ajoute automatiquement le token JWT aux requêtes HTTP.

### AuthGuard (à implémenter)
Protège les routes nécessitant une authentification.

## 🌐 Routes (Sprint 1)

| Route | Composant | Description | US |
|-------|-----------|-------------|-----|
| `/login` | LoginComponent | Connexion | US-002 |
| `/register` | RegisterComponent | Inscription | US-001 |
| `/forgot-password` | ForgotPasswordComponent | Mot de passe oublié | US-003 |
| `/dashboard` | DashboardComponent | Tableau de bord | - |

## 🎨 UI Framework

### Angular Material
```powershell
ng add @angular/material
```

Composants à utiliser :
- `MatFormField` / `MatInput` (formulaires)
- `MatButton`
- `MatCard`
- `MatDialog`
- `MatSnackBar` (notifications)
- `MatTable` (listes)

## 📝 Formulaires

### Reactive Forms (recommandé)
```typescript
loginForm = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', [Validators.required, Validators.minLength(8)]]
});
```

## 🧪 Tests

```powershell
npm test              # Lancer les tests (Karma + Jasmine)
```

## 📦 Build

```powershell
npm run build         # Build production
```

Les fichiers générés sont dans `dist/swiver-ia-frontend`

## 🚀 Fonctionnalités à implémenter (Sprint 1)

### US-001 : Inscription
- Formulaire reactive (email, password, firstName, lastName)
- Validation frontend
- Appel API `POST /auth/register`
- Message de confirmation

### US-002 : Connexion
- Formulaire reactive (email, password)
- Stockage JWT dans localStorage
- Redirection vers dashboard
- Gestion erreurs

### US-003 : Réinitialisation mot de passe
- Page demande (email)
- Page réinitialisation (nouveau password)
- Validation token

### US-004-008 : Multi-tenant & RBAC
- Interface admin (création tenant)
- Liste utilisateurs
- Invitation membres
- Attribution rôles
- Acceptation invitation

## 📚 Technologies

- **Framework** : Angular 17
- **Language** : TypeScript 5
- **UI** : Angular Material
- **State Management** : Services + RxJS (NgRx optionnel)
- **HTTP** : HttpClient + Interceptors
- **Routing** : Angular Router (lazy loading)
- **Tests** : Jasmine + Karma

---

**Sprint 1** : Structure et routes créées, composants à implémenter.
