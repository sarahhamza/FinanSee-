# 🔍 Flux Complet de Détection des Doublons Factures

## Architecture du Système

```
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (Angular)                                         │
│  - Page Facturation: Créer une facture                      │
│  - Page Alertes: Voir les doublons détectés                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
                    POST | GET
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  BACKEND (Express.js + PostgreSQL)                          │
│  - POST /api/invoices ────► InvoiceService.createInvoice()  │
│  - GET /api/invoices/alerts ──► getDuplicateAlerts()        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                  setImmediate()
                 (Non-bloquant)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  ML SERVICE (Python FastAPI)                                │
│  Port: http://localhost:8001                                │
│  - POST /fit ────► Entraîner le modèle TF-IDF               │
│  - POST /check ────► Vérifier doublons (seuil 60%)          │
└─────────────────────────────────────────────────────────────┘
```

---

## 1️⃣ ÉTAPE 1: Démarrage - Entraînement du Modèle ML

### Quand?
Au démarrage du serveur backend (`npm run dev`)

### Quoi?
```typescript
// backend/src/index.ts
import { fitModelOnStartup } from './services/invoice-duplicate-client.service';

// Au démarrage
app.listen(PORT, async () => {
  await fitModelOnStartup();
  console.log(`[STARTUP] Modèle ML chargé — prêt`);
});
```

### Résultat
```
[ML MODEL] Vectoriseur chargé depuis models/tfidf_vectorizer.joblib
[STARTUP] Modèle ML chargé — prêt
[ML MODEL] Vectoriseur entraîné sur 3 factures — vocabulaire : 49 termes
```

---

## 2️⃣ ÉTAPE 2: Création d'une Facture

### Requête HTTP
```bash
POST http://localhost:3000/api/invoices
Content-Type: application/json
X-Tenant-Id: {tenantId}
Authorization: Bearer {token}

{
  "customerId": "client-123",
  "issueDate": "2026-04-04",
  "dueDate": "2026-04-18",
  "currency": "EUR",
  "items": [
    {
      "description": "Service de développement",
      "quantity": 10,
      "unit": "hour",
      "priceHT": 75,
      "vatRate": 20
    }
  ]
}
```

### Flow Backend
```
1. InvoiceController.createInvoice()
   ↓
2. InvoiceService.createInvoice()
   - Valide le client
   - Crée la facture (status: 'draft')
   - Crée les lignes (invoiceItems)
   - Calcule totalHT, totalTTC
   ↓
3. setImmediate(() => checkAfterCreate(invoice))
   - Lance la vérification EN ARRIÈRE-PLAN
   - Ne bloque PAS la réponse
   ↓
4. Response HTTP 201: { invoice: {...} }
```

---

## 3️⃣ ÉTAPE 3: Vérification des Doublons (Arrière-plan)

### Fonction: `checkAfterCreate(newInvoice)`
**Fichier**: `backend/src/services/invoice-duplicate-client.service.ts`

### Algorithme
```typescript
1. Chercher les CANDIDATS
   - Factures du MÊME CLIENT
   - Créées dans les 48 DERNIÈRES HEURES
   - Status ≠ 'cancelled'
   
   SQL: SELECT * FROM invoices 
        WHERE tenantId = X 
        AND customerId = Y 
        AND createdAt >= NOW() - 48h
        AND status != 'cancelled'

2. Appeler le Microservice ML
   POST http://localhost:8001/check
   {
     "new_invoice": {...},           // La facture qu'on vient de créer
     "candidates": [...],             // Les candidates potentielles
     "threshold": 60                  // Seuil de similarité minimum
   }

3. Microservice ML retourne
   [
     {
       "invoice_id_1": "uuid-old",
       "invoice_id_2": "uuid-new",
       "ml_score": 85,                // Similarité: 85%
       "time_diff_minutes": 15,       // Créée 15 min après
       "matched_fields": ["amount", "description"],
       "alert_level": "critical",     // Basé sur score + heuristiques
       "explanation": {
         "summary": "Montants et descriptions très similaires",
         "recommendation": "Vérifier la duplication"
       }
     }
   ]

4. Sauvegarder en Base PostgreSQL
   INSERT INTO invoice_duplicate_alerts (
     tenantId, originalInvoiceId, duplicateInvoiceId,
     similarityScore, timeDifferenceMinutes,
     matchedFields, alertLevel, aiAnalysis, status
   ) VALUES (...)

5. Ré-entraîner le Modèle
   POST http://localhost:8001/fit
   {
     "invoices": [...candidates, newInvoice]
   }
```

### Output Serveur
```
[DUPLICATE] 🚨 Alerte CRITICAL — score: 85/100 — écart: 15 min
[ML MODEL] Vectoriseur entraîné sur 4 factures — vocabulaire: 52 termes
```

---

## 4️⃣ ÉTAPE 4: Affichage des Alertes dans le Frontend

### Requête HTTP
```bash
GET http://localhost:3000/api/invoices/alerts?status=pending&sortBy=createdAt&sortOrder=DESC
X-Tenant-Id: {tenantId}
Authorization: Bearer {token}
```

### Flow Backend
```
InvoiceController.getDuplicateAlerts()
↓
1. Valide les paramètres de tri
   - sortBy: whitelist ['createdAt', 'similarityScore', 'alertLevel', 'status']
   - sortOrder: valider 'ASC' | 'DESC'
   
2. SQL Query
   SELECT * FROM invoice_duplicate_alerts
   WHERE tenantId = X
   AND status = 'pending'
   ORDER BY createdAt DESC
   
3. JOIN avec les factures originales et dupliquées
   - originalInvoice: { invoiceNumber, customerId, totalTTC, createdAt }
   - duplicateInvoice: { invoiceNumber, customerId, totalTTC, createdAt }

4. Response JSON
   [
     {
       "id": "alert-uuid",
       "status": "pending",
       "similarityScore": 85,
       "alertLevel": "critical",
       "originalInvoice": {
         "id": "inv-001",
         "invoiceNumber": "INV-2026-001",
         "totalTTC": 900
       },
       "duplicateInvoice": {
         "id": "inv-002",
         "invoiceNumber": "INV-2026-002",
         "totalTTC": 900
       }
     }
   ]
```

### Frontend Display
```
Page: /invoices/alerts/view

┌─────────────────────────────────────┐
│  🚨 Alertes de Doublons de Factures  │
├─────────────────────────────────────┤
│ Statut: [⏳ En attente]              │
│ Niveau: [Tous les niveaux]          │
│ Trier: [Date de création ↓]         │
├─────────────────────────────────────┤
│                                     │
│ ┌──────────────────────────────────┐│
│ │ 🔴 CRITIQUE                      ││
│ │ INV-2026-001 vs INV-2026-002     ││
│ │ Score ML: 85% ████████░░░░░░░░░  ││
│ │ Écart: 15 minutes                ││
│ │                                  ││
│ │ [✅ Confirmer doublon] [❌ Rejet]││
│ └──────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

---

## 5️⃣ ÉTAPE 5: Examen et Résolution de l'Alerte

### Comptable Examine l'Alerte
```javascript
// Frontend: invoice-alerts.component.ts
submitReview() {
  this.alertService.reviewAlert(
    alertId,
    'confirmed_duplicate',  // OU 'false_positive'
    'Doublon confirmé — facture à annuler'
  ).subscribe(...);
}
```

### Requête HTTP
```bash
PATCH http://localhost:3000/api/invoices/alerts/{alertId}
X-Tenant-Id: {tenantId}
Authorization: Bearer {token}

{
  "action": "confirmed_duplicate",
  "reviewNote": "Doublon confirmé — facture à annuler"
}
```

### Backend Update
```sql
UPDATE invoice_duplicate_alerts
SET status = 'confirmed_duplicate',
    reviewedBy = userId,
    reviewedAt = NOW(),
    reviewNote = 'Doublon confirmé — facture à annuler'
WHERE id = alertId
AND tenantId = tenantId
```

---

## 📊 Métriques de Détection

### Machine Learning Service  

**Modèle**: TF-IDF + Cosine Similarity

**Critères d'alerte**:
```
ML Score       → Alert Level
─────────────────────────────
≥ 85%          → CRITICAL 🔴
70-84%         → HIGH 🟠
50-69%         → MEDIUM 🟡
30-49%         → LOW 🟢
< 30%          → Ignoré ❌
```

**Heuristiques supplémentaires**:
- Temps entre les factures: < 1h → -10 points
- Même montant TTC: -5 points
- Même client: facteur multiplicateur

---

## 🔄 Fichiers Impliqués

### Backend
- `invoice-duplicate-client.service.ts` - Logique ML & appels API
- `invoice.service.ts` - Création facture + appel checkAfterCreate
- `invoice.controller.ts` - Endpoints GET/PATCH alerts
- `invoice-duplicate-alert.model.ts` - Modèle PostgreSQL

### Frontend  
- `invoice-alert.service.ts` - HTTP calls
- `invoice-alerts.component.ts` - UI component
- `invoices.component.ts` - Bouton d'accès aux alertes

### Python ML
- `AI/DuplicateDetection/app/main.py` - FastAPI server
- `AI/DuplicateDetection/models/duplicate_detector.py` - TF-IDF + Cosine
- `AI/DuplicateDetection/models/tfidf_vectorizer.joblib` - Model cache

---

## 🚀 Test du Système Complet

### 1. Démarrer les services
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && ng serve

# Terminal 3: ML Service
cd AI/DuplicateDetection && python app/main.py
```

### 2. Créer une première facture
```
POST /api/invoices
{customerId, items...}
→ Response 201: invoice-1
```

### 3. Créer une deuxième facture SIMILAIRE
```
POST /api/invoices
{customerId, montant similaire, items similaires...}
→ Response 201: invoice-2
```

### 4. Vérifier les alertes
```
GET /api/invoices/alerts?status=pending
→ Response: [alert avec invoice-1 vs invoice-2]
```

### 5. Examiner et valider
```
PATCH /api/invoices/alerts/{alertId}
{action: 'confirmed_duplicate'}
→ Status passe à 'confirmed_duplicate'
```

---

## ✅ Points Clés du Système

✅ **Non-bloquant**: Détection en arrière-plan via `setImmediate()`
✅ **Intelligent**: ML score + heuristiques commerciales
✅ **Sûr**: Whitelist des colonnes de tri, validation du seuil
✅ **Évite les doublons**: Vérification `status != 'false_positive'`
✅ **Adaptation continue**: Ré-entraînement après chaque création
✅ **Audit**:  `reviewedBy`, `reviewedAt`, `reviewNote` pour la traçabilité

---

## 🐛 Correction Appliquée

**Problème**: Erreur 500 sur GET /api/invoices/alerts
```
Cause: sortBy et sortOrder non validés → Injection SQL possible
```

**Solution**: 
```typescript
// Whitelist des colonnes autorisées
const allowedSortColumns = ['createdAt', 'similarityScore', 'alertLevel', 'status'];
if (!allowedSortColumns.includes(sortBy)) sortBy = 'createdAt';

// Validation de l'ordre
if (!['ASC', 'DESC'].includes(sortOrder)) sortOrder = 'DESC';
```

---

## 📱 Prochaines Étapes

1. ✅ Rebuild backend: `npm run build`
2. ✅ Restart backend: `npm run dev`
3. ✅ Tester création facture
4. ✅ Vérifier les alertes s'affichent
5. ⏳ Implémenter webhook/notification pour alertes
6. ⏳ Dashboard analytics des doublons
