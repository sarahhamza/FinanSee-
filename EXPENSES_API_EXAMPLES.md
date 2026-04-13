# 🧪 Tests API - Exemples cURL & Requests

## 📝 Variables d'environnement utiles
```bash
TOKEN="your-jwt-token-here"
TENANT_ID="your-tenant-id"
API_URL="http://localhost:3000/api"
```

---

## 🏷️ CATÉGORIES DE DÉPENSES

### 1. Initialiser les catégories par défaut
```bash
curl -X POST "${API_URL}/expenses/categories/init-defaults" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json"
```

**Response**: Crée 8 catégories (Fournitures, Déplacements, Repas, etc.)

### 2. Lister les catégories
```bash
curl -X GET "${API_URL}/expenses/categories" \
  -H "Authorization: Bearer ${TOKEN}"
```

**Response**:
```json
[
  {
    "id": "uuid",
    "tenantId": "uuid",
    "name": "Fournitures",
    "color": "#3B82F6",
    "isDefault": true,
    "createdAt": "2026-04-12T...",
    "expenses": []
  }
]
```

### 3. Créer une catégorie personnalisée
```bash
curl -X POST "${API_URL}/expenses/categories" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Formation & Conférences",
    "description": "Formations professionnelles et conférences",
    "color": "#E879F9",
    "icon": "graduation-cap",
    "isDefault": false
  }'
```

### 4. Statistiques par catégorie
```bash
curl -X GET "${API_URL}/expenses/categories/statistics?startDate=2026-01-01&endDate=2026-04-12" \
  -H "Authorization: Bearer ${TOKEN}"
```

---

## 💰 DÉPENSES

### 1. Créer une nouvelle dépense
```bash
curl -X POST "${API_URL}/expenses" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "categoryId": "category-uuid",
    "supplierId": "supplier-uuid",
    "supplierName": "Office Depot",
    "amountHT": 150,
    "vatRate": 20,
    "expenseDate": "2026-04-12",
    "description": "Fournitures de bureau",
    "reference": "FACTURE-2024-001",
    "notes": "Ordre de mission #42"
  }'
```

**Response**:
```json
{
  "message": "Dépense créée avec succès",
  "expense": {
    "id": "expense-uuid",
    "supplierName": "Office Depot",
    "amountHT": 150,
    "vatAmount": 30,
    "amount": 180,
    "status": "pending",
    "hasAnomaly": false,
    "createdAt": "2026-04-12T10:30:00Z"
  }
}
```

### 2. Lister les dépenses avec filtres
```bash
# Sur les 30 derniers jours
curl -X GET "${API_URL}/expenses?limit=50&offset=0&startDate=2026-03-13&endDate=2026-04-12" \
  -H "Authorization: Bearer ${TOKEN}"

# Avec filtres spécifiques
curl -X GET "${API_URL}/expenses?categoryId=cat-uuid&status=pending&hasAnomaly=false&search=office" \
  -H "Authorization: Bearer ${TOKEN}"

# Uniquement les anomalies
curl -X GET "${API_URL}/expenses?hasAnomaly=true" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 3. Récupérer le détail d'une dépense
```bash
curl -X GET "${API_URL}/expenses/expense-uuid" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 4. Mettre à jour une dépense
```bash
curl -X PATCH "${API_URL}/expenses/expense-uuid" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "supplierName": "Office Depot France",
    "description": "Modification de la description"
  }'
```

### 5. Valider une dépense (comptable)
```bash
curl -X POST "${API_URL}/expenses/expense-uuid/validate" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "Validé - Demande reçue et analysée"
  }'
```

### 6. Rejeter une dépense
```bash
curl -X POST "${API_URL}/expenses/expense-uuid/reject" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Montant non conforme - Dépassement de la limite T&D"
  }'
```

### 7. Supprimer une dépense
```bash
curl -X DELETE "${API_URL}/expenses/expense-uuid" \
  -H "Authorization: Bearer ${TOKEN}"
```

---

## 🚨 DÉTECTION D'ANOMALIES

### 1. Lancer la détection d'anomalies manuellement
```bash
curl -X POST "${API_URL}/expenses/anomalies/detect" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json"
```

**Response**:
```json
{
  "message": "Détection complète: 3 anomalies trouvées",
  "count": 3,
  "anomalies": [
    {
      "id": "anomaly-uuid",
      "expenseId": "expense-uuid",
      "type": "supplier_outlier",
      "severity": "high",
      "score": 0.78,
      "description": "Montant inhabituel pour Office Depot: 2500€ vs moyenne 150€",
      "details": {
        "amount": 2500,
        "mean": 150,
        "deviation": 1566.67,
        "zScore": 3.2
      }
    }
  ]
}
```

### 2. Lister les anomalies avec filtres
```bash
# Toutes les anomalies
curl -X GET "${API_URL}/expenses/anomalies/list?limit=50&offset=0" \
  -H "Authorization: Bearer ${TOKEN}"

# Uniquement les anomalies critiques
curl -X GET "${API_URL}/expenses/anomalies/list?severity=critical" \
  -H "Authorization: Bearer ${TOKEN}"

# Anomalies par type
curl -X GET "${API_URL}/expenses/anomalies/list?type=supplier_outlier" \
  -H "Authorization: Bearer ${TOKEN}"

# Anomalies non résolues
curl -X GET "${API_URL}/expenses/anomalies/list?status=flagged" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 3. Marquer une anomalie comme faux positif
```bash
curl -X POST "${API_URL}/expenses/expense-uuid/anomalies/anomaly-uuid/false-positive" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "comment": "Faux positif - Achat groupé annuel habituel"
  }'
```

---

## 📊 STATISTIQUES & REPORTING

### 1. Statistiques globales
```bash
curl -X GET "${API_URL}/expenses/statistics" \
  -H "Authorization: Bearer ${TOKEN}"
```

**Response**:
```json
{
  "overall": [
    {
      "status": "pending",
      "totalAmount": 5000,
      "totalHT": 4166.67,
      "totalVAT": 833.33,
      "count": 15
    }
  ],
  "byCategory": [
    {
      "categoryId": "cat-uuid",
      "category": { "name": "Fournitures", "color": "#3B82F6" },
      "total": 2500,
      "count": 10
    }
  ],
  "anomalies": [
    {
      "severity": "high",
      "count": 3
    }
  ]
}
```

### 2. Statistiques sur période spécifique
```bash
curl -X GET "${API_URL}/expenses/statistics?startDate=2026-01-01&endDate=2026-03-31" \
  -H "Authorization: Bearer ${TOKEN}"
```

### 3. Export (structure préparée)
```bash
# PDF (à implémenter)
curl -X GET "${API_URL}/expenses/export/pdf?startDate=2026-01-01&endDate=2026-04-12" \
  -H "Authorization: Bearer ${TOKEN}" \
  -o expenses_report.pdf

# Excel (à implémenter)
curl -X GET "${API_URL}/expenses/export/excel?startDate=2026-01-01&endDate=2026-04-12" \
  -H "Authorization: Bearer ${TOKEN}" \
  -o expenses_report.xlsx
```

---

## 📋 Cas d'Usage Complets

### Workflow 1: Créer & Valider une dépense

```bash
#!/bin/bash

TOKEN="your-token"
API="${http://localhost:3000/api}"

# 1. Récupérer les catégories
curl -X GET "${API}/expenses/categories" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.[] | select(.name=="Fournitures") | .id'

# 2. Créer la dépense
EXPENSE=$(curl -X POST "${API}/expenses" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "categoryId": "uuid",
    "supplierName": "Supplier X",
    "amountHT": 100,
    "vatRate": 20,
    "expenseDate": "2026-04-12"
  }' | jq -r '.expense.id')

echo "Expense created: $EXPENSE"

# 3. Vérifier les anomalies
curl -X POST "${API}/expenses/anomalies/detect" \
  -H "Authorization: Bearer ${TOKEN}"

# 4. Valider la dépense
curl -X POST "${API}/expenses/${EXPENSE}/validate" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"notes": "Validé"}'
```

### Workflow 2: Détecter et gérer les anomalies

```bash
#!/bin/bash

# 1. Lancer la détection
RESULT=$(curl -X POST "${API}/expenses/anomalies/detect" \
  -H "Authorization: Bearer ${TOKEN}")

# 2. Extraire les anomalies
ANOMALIES=$(echo $RESULT | jq '.anomalies[]')

# 3. Pour chaque anomalie
echo "$ANOMALIES" | while read anomaly; do
  ANOMALY_ID=$(echo $anomaly | jq -r '.id')
  EXPENSE_ID=$(echo $anomaly | jq -r '.expenseId')
  SEVERITY=$(echo $anomaly | jq -r '.severity')
  
  if [ "$SEVERITY" = "critical" ]; then
    echo "⚠️ Anomalie critique: $ANOMALY_ID"
    # Marquer comme faux positif si applicable
    # curl -X POST "${API}/expenses/${EXPENSE_ID}/anomalies/${ANOMALY_ID}/false-positive"
  fi
done
```

---

## 🔧 Debugging Commands

### Vérifier les dépenses par statut
```bash
for status in pending categorized validated rejected; do
  echo "🔹 Status: $status"
  curl -s -X GET "${API_URL}/expenses?status=${status}&limit=10" \
    -H "Authorization: Bearer ${TOKEN}" | jq '.count'
done
```

### Audit: Voir toutes les modifications
```bash
curl -X GET "${API_URL}/expenses?limit=100" \
  -H "Authorization: Bearer ${TOKEN}" | \
  jq '.expenses[] | {id, updatedAt, createdAt, status}'
```

### Performance: Test avec 1000 dépenses
```bash
for i in {1..1000}; do
  curl -s -X POST "${API_URL}/expenses" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "{
      \"categoryId\": \"cat-uuid\",
      \"supplierName\": \"Supplier $i\",
      \"amountHT\": $((RANDOM % 5000)),
      \"vatRate\": 20,
      \"expenseDate\": \"2026-04-12\"
    }" > /dev/null &
  
  [ $((i % 100)) -eq 0 ] && echo "Created $i expenses..."
done
```

---

## 📞 Debugging Tips

1. **Token expiré**: Renouveler le token
2. **Anomalies non détectées**: Vérifier min 3 transactions par fournisseur
3. **Erreur 401**: Vérifier Authorization header
4. **Erreur 403**: Vérifier rôle utilisateur  
5. **Erreur 409**: Catégorie en doublon (unicité par tenant)

---

**Dernière mise à jour**: April 12, 2026
