# 🎯 PROBLÈME IDENTIFIÉ ET RÉSOLU

## ❌ Erreur 500 sur GET /api/invoices/alerts

```
GET http://localhost:3000/api/invoices/alerts?status=pending&sortBy=createdAt&sortOrder=DESC
→ 500 Internal Server Error
```

## 🔍 Cause Trouvée

La **table PostgreSQL `invoice_duplicate_alerts` n'existe pas en base de données**.

Quand Sequelize essaie de faire une requête SELECT sur une table inexistante, PostgreSQL retourne une erreur 500.

## ✅ Solution Appliquée

### Étape 1: Migration Créée ✓
**Fichier**: `backend/migrations/1712268000000_create-invoice-duplicate-alerts-table.ts`

Cette migration crée:
- ✓ Deux ENUM types PostgreSQL:
  - `alert_level_enum` (low, medium, high, critical)
  - `alert_status_enum` (pending, reviewed, confirmed_duplicate, false_positive)
- ✓ Table `invoice_duplicate_alerts` avec toutes les colonnes
- ✓ Index sur les colonnes fréquemment filtrées et triées

### Étape 2: Exécuter la Migration (À FAIRE)

Ouvrez un terminal dans VS Code et exécutez:

```bash
cd backend
npm run migrate:up
```

**Résultat attendu**:
```
migrating: 1712268000000_create-invoice-duplicate-alerts-table
  ✓ all ok
```

### Étape 3: Rebuild et Restart Backend

```bash
# Terminal 1: Build
npm run build

# Terminal 2: Start
npm run dev
```

### Étape 4: Tester le Flux Complet

1. **Créer Invoice #1**:
   ```
   POST http://localhost:3000/api/invoices
   {
     "customerId": "client-uuid",
     "items": [...]
   }
   ```
   Attendre 2-3 secondes

2. **Créer Invoice #2** (similaire au même client):
   ```
   POST http://localhost:3000/api/invoices
   {
     "customerId": "client-uuid",
     "items": [identiques ou très similaires...]
   }
   ```
   Attendre 2-3 secondes pour que le ML check s'exécute

3. **Voir les Alertes**:
   ```
   GET http://localhost:3000/api/invoices/alerts
   ```
   Ça devrait maintenant retourner un tableau avec l'alerte au lieu d'une erreur 500!

4. **Vérifier les Logs**:
   - Backend log: `[DUPLICATE] 🚨 Alerte CRITICAL — score: XX/100...`
   - ML service log: `POST /check` retourne les scores de similarité

---

## 📋 Checklist de Vérification

- [ ] Migration exécutée: `npm run migrate:up`
- [ ] Backend rebuild: `npm run build`
- [ ] Backend restarté: `npm run dev` (terminal séparé)
- [ ] Uvicorn/ML service tournent sur port 8001
- [ ] Créé Invoice #1
- [ ] Créé Invoice #2 (similaire)
- [ ] GET /api/invoices/alerts retourne JSON (pas 500)
- [ ] Alertes s'affichent dans le dashboard frontend

---

## 🔧 Débogage: Vérifier que Tout Fonctionne

Si vous avez toujours une erreur, exécutez ces commandes dans psql:

```sql
-- Vérifier que la table existe
\d invoice_duplicate_alerts

-- Vérifier les ENUMs
SELECT typname, typtype, typlen FROM pg_type WHERE typname LIKE 'alert%';

-- Vérifier les données
SELECT * FROM invoice_duplicate_alerts LIMIT 5;
```

---

## 📊 Flux Complet Après Migration

```
1. Création Invoice-2 (similaire à Invoice-1)
   ↓
2. setImmediate(() => checkAfterCreate())
   ↓
3. Recherche candidats (Invoice-1 du même client, 48h)
   ↓
4. POST http://localhost:8001/check
   [ML Service calcule similarité TF-IDF]
   ↓
5. INSERT INTO invoice_duplicate_alerts
   [Grâce à la migration, la table existe maintenant!]
   ↓
6. GET /api/invoices/alerts
   [Retourne JSON avec les alertes pendant les 48h]
   ↓
7. Frontend affiche le dashboard d'alertes ✅
```

---

## ✨ Après Migration

- ✅ Erreur 500 disparait
- ✅ Les doublons s'affichent dans `/invoices/alerts/view`
- ✅ Comptable peut examiner et marquer comme 'confirmed_duplicate'
- ✅ Audit trail: reviewedBy, reviewedAt, reviewNote

**Prochaines étapes**:
1. Tester le système avec les 2 factures similaires
2. Marquer les alertes comme confirmées/fausses
3. Ajouter des webhooks pour notification en temps réel (optionnel)
4. Dashboard analytics des doublons (optionnel)
