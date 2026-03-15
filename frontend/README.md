# FinanSee - Frontend

## ðŸš€ DÃ©marrage rapide

### PrÃ©requis
- Node.js 18+
- Angular CLI 17+ : `npm install -g @angular/cli`

### Installation

```powershell
cd frontend
npm install
```

### Lancer en dÃ©veloppement

```powershell
npm start
```

L'application dÃ©marre sur `http://localhost:4200`

## ðŸ“ Structure du projet

```
frontend/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ core/              # Services, interceptors, guards
â”‚   â”‚   â”‚   â”œâ”€â”€ services/      # AuthService, TenantService, etc.
â”‚   â”‚   â”‚   â”œâ”€â”€ interceptors/  # HTTP interceptors (auth)
â”‚   â”‚   â”‚   â””â”€â”€ guards/        # Route guards (AuthGuard)
â”‚   â”‚   â”œâ”€â”€ features/          # Modules fonctionnels
â”‚   â”‚   â”‚   â”œâ”€â”€ auth/          # Login, Register, ForgotPassword
â”‚   â”‚   â”‚   â”œâ”€â”€ dashboard/     # Dashboard principal
â”‚   â”‚   â”‚   â”œâ”€â”€ tenants/       # Gestion entreprises
â”‚   â”‚   â”‚   â”œâ”€â”€ users/         # Gestion utilisateurs
â”‚   â”‚   â”‚   â””â”€â”€ invitations/   # Invitations
â”‚   â”‚   â”œâ”€â”€ shared/            # Composants rÃ©utilisables
â”‚   â”‚   â”‚   â”œâ”€â”€ components/    # Boutons, cards, etc.
â”‚   â”‚   â”‚   â””â”€â”€ directives/    # Directives custom
â”‚   â”‚   â”œâ”€â”€ app.component.ts   # Composant racine
â”‚   â”‚   â”œâ”€â”€ app.config.ts      # Configuration app
â”‚   â”‚   â””â”€â”€ app.routes.ts      # Routes
â”‚   â”œâ”€â”€ environments/          # Variables d'env
â”‚   â”œâ”€â”€ assets/                # Images, fonts
â”‚   â”œâ”€â”€ styles.scss            # Styles globaux
â”‚   â””â”€â”€ index.html
â”œâ”€â”€ angular.json
â”œâ”€â”€ package.json
â””â”€â”€ tsconfig.json
```

## ðŸŽ¨ Architecture Angular 17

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

## ðŸ” Authentification

### AuthService
- `register()` - US-001
- `login()` - US-002
- `forgotPassword()` - US-003
- `resetPassword()` - US-003
- `isAuthenticated()`
- `logout()`

### AuthInterceptor
Ajoute automatiquement le token JWT aux requÃªtes HTTP.

### AuthGuard (Ã  implÃ©menter)
ProtÃ¨ge les routes nÃ©cessitant une authentification.

## ðŸŒ Routes principales

| Route | Composant | Description | US |
|-------|-----------|-------------|-----|
| `/login` | LoginComponent | Connexion | US-002 |
| `/register` | RegisterComponent | Inscription | US-001 |
| `/forgot-password` | ForgotPasswordComponent | Mot de passe oubliÃ© | US-003 |
| `/dashboard` | DashboardComponent | Tableau de bord | - |
| `/clients` | ClientsListComponent | Gestion portefeuille clients | FinanSee AI |
| `/invoices` | InvoiceListComponent | Facturation et recouvrement | FinanSee AI |
| `/expenses` | ExpenseListComponent | Gestion des dÃ©penses | FinanSee AI |
| `/ai/alerts` | RiskAlertsComponent | Cockpit de risques et alertes IA | FinanSee AI |

## ðŸŽ¨ UI Framework

### Angular Material
```powershell
ng add @angular/material
```

Composants Ã  utiliser :
- `MatFormField` / `MatInput` (formulaires)
- `MatButton`
- `MatCard`
- `MatDialog`
- `MatSnackBar` (notifications)
- `MatTable` (listes)

## ðŸ“ Formulaires

### Reactive Forms (recommandÃ©)
```typescript
loginForm = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', [Validators.required, Validators.minLength(8)]]
});
```

## ðŸ§ª Tests

```powershell
npm test              # Lancer les tests (Karma + Jasmine)
```

## ðŸ“¦ Build

```powershell
npm run build         # Build production
```

Les fichiers gÃ©nÃ©rÃ©s sont dans `dist/finansee-frontend`

## ðŸš€ FonctionnalitÃ©s mÃ©tier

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

### US-003 : RÃ©initialisation mot de passe
- Page demande (email)
- Page rÃ©initialisation (nouveau password)
- Validation token

### US-004-008 : Multi-tenant & RBAC
- Interface admin (crÃ©ation tenant)
- Liste utilisateurs
- Invitation membres
- Attribution rÃ´les
- Acceptation invitation

### Modules FinanSee AI
- Gestion clients avec crÃ©ation, Ã©dition et suivi des encaissements
- Facturation avec crÃ©ation rapide, statuts mÃ©tier et KPI d'encours
- DÃ©penses avec ventilation par catÃ©gorie et workflow de validation
- Cockpit IA avec score de risque, alertes, KPI de trÃ©sorerie et tendances mensuelles

## ðŸ“š Technologies

- **Framework** : Angular 17
- **Language** : TypeScript 5
- **UI** : Angular Material
- **State Management** : Services + RxJS (NgRx optionnel)
- **HTTP** : HttpClient + Interceptors
- **Routing** : Angular Router (lazy loading)
- **Tests** : Jasmine + Karma

---

Le frontend expose dÃ©sormais les modules opÃ©rationnels et le cockpit prÃ©dictif associÃ©s Ã  FinanSee AI.

