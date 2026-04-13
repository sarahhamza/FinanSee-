# ✅ CHECKLIST D'IMPLÉMENTATION

## 📦 Phase 1: DÉPLOIEMENT IMMÉDIAT (MVP)

### Backend Setup
- [ ] **Migrations**: Exécuter toutes les migrations
  ```bash
  npm run migrate:up
  # Vérifier: 4 nouvelles tables (expense_categories, expenses, expense_attachments, expense_anomalies)
  ```

- [ ] **Models**: Vérifier les modèles dans `src/models/`
  ```bash
  # Fichiers créés:
  # ✅ expense-category.model.ts
  # ✅ expense.model.ts
  # ✅ expense-attachment.model.ts
  # ✅ expense-anomaly.model.ts
  ```

- [ ] **Services**: Vérifier les services dans `src/services/`
  ```bash
  # Fichiers créés:
  # ✅ expense.service.ts (CRUD principal)
  # ✅ expense-category.service.ts
  # ✅ expense-anomaly-detection.service.ts (IA)
  ```

- [ ] **Controllers**: Vérifier les contrôleurs dans `src/controllers/`
  ```bash
  # Fichiers créés:
  # ✅ expense.controller.ts
  # ✅ expense-category.controller.ts
  ```

- [ ] **Routes**: Vérifier routes dans `src/routes/`
  ```bash
  # ✅ expense.routes.ts créé
  # ✅ Routes intégrées dans src/index.ts
  ```

- [ ] **Test Backend**: Vérifier les routes
  ```bash
  npm run dev
  # Test: GET http://localhost:3000/api/expenses → 200/401
  ```

### Frontend Setup
- [ ] **Models**: Créé `experiences/models/expense.model.ts`
  ```bash
  # Types TypeScript complets
  ```

- [ ] **Service API**: Créé `expenses/services/expense.service.ts`
  ```bash
  # Client RxJS pour tous les endpoints
  ```

- [ ] **Composants**: Vérifier tous les composants
  ```bash
  # ✅ expense-form.component.ts
  # ✅ expenses-list.component.ts
  # ✅ anomalies-dashboard.component.ts
  # ✅ expense-reporting.component.ts
  # ✅ categories-management.component.ts
  # ✅ expenses.component.ts (layout)
  ```

- [ ] **Routes**: Vérifier routes
  ```bash
  # ✅ expenses.routes.ts créé
  # ✅ Intégré dans app.routes.ts
  ```

- [ ] **Navigation**: Ajouter menu
  ```html
  <!-- Dans le layout principal (sidebar/navbar) -->
  <a routerLink="/expenses" class="nav-item">
    📊 Dépenses
  </a>
  ```

- [ ] **Test Frontend**: Lancer app
  ```bash
  npm start
  # Tester: Naviguer vers http://localhost:4200/expenses
  ```

---

## 🔑 Phase 1.5: CONFIGURATION SÉCURITÉ

- [ ] **Permissions RBAC**: Ajouter permissions (dans `role-permission.guard.ts`)
  ```typescript
  // Ajouter les permissions:
  canManageExpenses: { resource: 'expenses', action: 'manage' },
  canViewExpenses: { resource: 'expenses', action: 'view' },
  canValidateExpenses: { resource: 'expenses', action: 'validate' },
  ```

- [ ] **Rôles**: Assigner permissions par rôle
  ```
  Team Member: canManageExpenses, canViewExpenses
  Accountant: canManageExpenses + canValidateExpenses + canViewExpenses
  Business Owner: canViewExpenses
  ```

- [ ] **Test Authentification**: Vérifier auth
  ```bash
  curl -X GET http://localhost:3000/api/expenses \
    -H "Authorization: Bearer INVALID_TOKEN"
  # Devrait retourner 401
  ```

---

## 🚀 Phase 2: PRODUCTION-READY

### À Implémenter (Priorité:  HIGH)

- [ ] **Upload Justificatifs**
  - Créer: `backend/src/services/file-storage.service.ts`
  - Endpoint: `POST /api/expenses/:id/attachments`
  - Formats: JPG, PNG, PDF
  - Max: 10MB
  - Stockage: `/uploads/expenses/{tenantId}/{expenseId}/`

- [ ] **Export PDF/Excel**
  - Installer: `npm install pdfmake exceljs`
  - Endpoint: `GET /api/expenses/export/pdf`
  - Endpoint: `GET /api/expenses/export/excel`

- [ ] **Graphiques Chart.js**
  - Installer: `npm install chart.js ng2-charts`
  - Component: `chart-component.ts`
  - Dashboard: Dépenses par mois, tendances

### À Implémenter (Priorité: MEDIUM)

- [ ] **Pagination Backend**
  - Limiter résultats: 50 par défaut
  - Offset/limit dans queries

- [ ] **Notifications Email**
  - Anomalies critiques → Email comptable
  - Validation → Email créateur
  - Cron job: "Rapport hebdomadaire"

- [ ] **Dépenses Récurrentes**
  - Champ: `isRecurring`, `frequency`, `nextDate`
  - Cron: Créer automatiquement chaque mois

- [ ] **Historique Complet**
  - Table: `expense_audit_log`
  - Logger: CREATE, UPDATE, DELETE actions

---

## 🧪 Tests & Validation

### Tests Unitaires
```bash
# Backend services
ng test --include='**/expense*.service.spec.ts'

# Frontend components
ng test --include='**/expenses/*.component.spec.ts'
```

### Tests Intégration
```bash
# 1. Créer 10 dépenses
# 2. Lancer détection anomalies
# 3. Vérifier résultat attendu
# 4. Valider dépenses
# 5. Voir stats mises à jour
```

### Tests Manuels - Workflow Complet
1. **Login** → Sélectionner tenant
2. **Initialiser** → Catégories par défaut
3. **Créer 5 dépenses** → normales + anormales
4. **Détecter** → Vérifier anomalies flaggées
5. **Valider** → Changer statut
6. **Reporter** → Voir stats mises à jour
7. **Marquer FP** → Vérifier faux positif

---

## 📋 Configuration Initiale Requise

### Données Seed
```sql
-- Créer 8 catégories par défaut
INSERT INTO expense_categories (id, tenantId, name, color, isDefault, createdBy)
VALUES 
  (uuid_generate_v4(), tenant_id, 'Fournitures', '#3B82F6', true, user_id),
  (uuid_generate_v4(), tenant_id, 'Déplacements', '#8B5CF6', true, user_id),
  ...
```

### Permissions par Rôle
```json
{
  "admin": {"canManageExpenses": true, "canValidateExpenses": true},
  "accountant": {"canManageExpenses": true, "canValidateExpenses": true},
  "team_member": {"canManageExpenses": true, "canValidateExpenses": false},
  "owner": {"canManageExpenses": false, "canValidateExpenses": false}
}
```

---

## 🔍 Vérification Post-Déploiement

### Checklist Backend
- [ ] Les 4 migrations s'exécutent sans erreur
- [ ] Tables créées avec bons indexes
- [ ] Routes disponibles: `GET /api/expenses` retourne 200/401
- [ ] Détection anomalies fonctionne (min 3 dépenses)
- [ ] Logs bien structurés

### Checklist Frontend
- [ ] Module expenses charge correctement
- [ ] Formulaire création valide les champs
- [ ] Tableau liste affiche dépenses
- [ ] Dashboard anomalies fonctionne
- [ ] Reporting affiche KPI

### Checklist Sécurité
- [ ] Auth guard: Routes protégées
- [ ] Tenant isolation: Pas accès autre tenant
- [ ] Permissions: Comptable peut valider, Team Member non
- [ ] Input validation: Montants > 0
- [ ] SQL injection: Sequelize parameterized queries

---

## 🐛 Debugging Courant

| Symptôme | Cause | Solution |
|----------|-------|----------|
| **404 sur /expenses** | Routes pas intégrées | Vérifier app.routes.ts |
| **Pas d'anomalies** | Besoin min 3 dépenses | Créer plus dépenses |
| **Error 401** | Token expiré | Renouveler JWT |
| **Error 403** | Permission insuffisante | Vérifier rôle |
| **DB connection fail** | PostgreSQL not running | `sudo service postgresql start` |
| **Migration error** | Syntax error | Check migrations files |

---

## 📊 Métriques de Performance

### Cibles
- ✅ Créer dépense: < 200ms
- ✅ Lister 100 dépenses: < 500ms
- ✅ Détecter anomalies (1k dépenses): < 2s
- ✅ Générer dashboard: < 1s

### Monitoring
```bash
# Backend: Activer logs perf
ENABLE_PERF_LOGS=true npm start

# Frontend: DevTools timeline
Chrome → F12 → Performance → Record
```

---

## 📞 Points de Contact

### Questions Backend?
- Voir: `backend/src/services/expense*.service.ts`
- Docs: `EXPENSES_MODULE_DOCUMENTATION.md`

### Questions Frontend?
- Voir: `frontend/src/app/features/expenses/`
- Docs: `README_EXPENSES_MODULE.md`

### Questions Algorithmes IA?
- Voir: `backend/src/services/expense-anomaly-detection.service.ts`
- Lire: Section IA dans documentations

### Questions API?
- Voir: `EXPENSES_API_EXAMPLES.md`
- Test: `curl` examples

---

## 🎯 Étapes Suivantes

### Immédiat (1 jour)
1. ✅ Exécuter migrations
2. ✅ Démarrer backend & frontend
3. ✅ Tester routes API basiques
4. ✅ Créer quelques dépenses test

### Court terme (1 semaine)
1. ✅ Implémenter upload justificatifs
2. ✅ Intégrer Chart.js
3. ✅ Ajouter exports PDF/Excel
4. ✅ Tests unitaires

### Moyen terme (2-4 semaines)
1. ✅ Dépenses récurrentes
2. ✅ Notifications email
3. ✅ Workflow multi-niveaux
4. ✅ Import CSV batch

---

## 📈 Signaux de Succès

- ✅ Créer dépense en < 3 clics
- ✅ Anomalies détectées automatiquement
- ✅ Comptable valide dépense
- ✅ Dashboard affiche KPI corrects
- ✅ Export PDF readable
- ✅ Aucune fuite de données (tenant isolation OK)
- ✅ Performance acceptable (< 2s pour gros volumes)

---

## 🎓 Documentation de Référence

1. **README_EXPENSES_MODULE.md** - Vue d'ensemble
2. **EXPENSES_MODULE_DOCUMENTATION.md** - Specs techniques
3. **EXPENSES_API_EXAMPLES.md** - Exemples d'utilisation
4. **Cette checklist** - Déploiement & vérification

---

**Status**: 🟢 READY FOR DEPLOYMENT  
**Version**: 1.0.0 MVP  
**Last Updated**: April 12, 2026
