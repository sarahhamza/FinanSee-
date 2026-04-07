# 🚨 Invoice Duplicate Detection — Complete Guide

## Overview
When you create a new invoice, the system automatically:
1. ✅ Detects duplicate invoices using AI (TF-IDF + Cosine Similarity)
2. 📊 Generates alerts with risk levels (critical, high, medium, low)
3. 💾 Stores alerts in `InvoiceDuplicateAlert` table
4. 👨‍💼 Allows accountants to review and confirm/reject duplicates

## How It Works

### 1. **Invoice Creation** → Automatic Duplicate Check
When you POST to `/api/invoices`:
```
POST /api/invoices
{
  "customerId": "abc-123",
  "issueDate": "2026-04-04",
  "dueDate": "2026-05-04",
  "items": [ ... ],
  ...
}
```

The backend automatically:
- ✅ Creates the invoice
- 📡 Checks against invoices from the same customer (last 48 hours)
- 🤖 Calls the Python ML microservice at `http://localhost:8001/check`
- 💾 Saves `InvoiceDuplicateAlert` records if duplicates found
- ⚡ All non-blocking (doesn't delay API response)

### 2. **AI Analysis** — How It Detects Duplicates

The Python microservice analyzes:
- **Text Similarity** (30%): Invoice notes, customer names
- **Numeric Similarity** (70%): Amounts, quantities, item counts
- **Time Difference**: Gap between creation timestamps
- **Risk Scoring**: Combines all factors

#### Alert Levels:
```
CRITICAL: score ≥ 90 + created ≤ 15 min apart
HIGH:     score ≥ 80 + created ≤ 60 min apart
MEDIUM:   score ≥ 70
LOW:      score < 70
```

### 3. **Accountant Workflow** — Review Alerts

#### Get All Alerts
```
GET /api/invoices/alerts
?status=pending
&alertLevel=high
&sortBy=createdAt
&sortOrder=DESC
```

Returns:
```json
[
  {
    "id": "alert-123",
    "originalInvoiceId": "inv-001",
    "duplicateInvoiceId": "inv-002",
    "similarityScore": 92.5,
    "alertLevel": "high",
    "aiAnalysis": "Invoices quasi-identiques créées à 25 min d'intervalle..."
  }
]
```

#### Review an Alert
```
PATCH /api/invoices/alerts/:alertId
{
  "action": "confirmed_duplicate",
  "reviewNote": "Confirmed by finance team, cancelling duplicate"
}
```

**Actions:**
- `"confirmed_duplicate"` → Duplicate invoice is marked as `cancelled`
- `"false_positive"` → Alert dismissed (not actually a duplicate)

## API Endpoints

### Create Invoice (with Auto-Check)
```
POST /api/invoices
Authorization: Bearer <token>
X-Tenant-Id: <tenantId>

{
  "customerId": "...",
  "issueDate": "2026-04-04T00:00:00Z",
  "dueDate": "2026-05-04T00:00:00Z",
  "currency": "EUR",
  "notes": "...",
  "items": [
    {
      "description": "Product XYZ",
      "quantity": 5,
      "priceHT": 99.99,
      "vatRate": 20,
      "totalHT": 499.95
    }
  ]
}
```

**Response:**
```json
{
  "id": "inv-123",
  "invoiceNumber": "FACT-2026-04-0001",
  "status": "draft",
  "note": "Duplicate check running in background..."
}
```

### Get Duplicate Alerts
```
GET /api/invoices/alerts?status=pending&alertLevel=high
Authorization: Bearer <token>
X-Tenant-Id: <tenantId>
```

### Review Alert
```
PATCH /api/invoices/alerts/:alertId
Authorization: Bearer <token>
X-Tenant-Id: <tenantId>

{
  "action": "confirmed_duplicate",
  "reviewNote": "Confirmed as duplicate after verification"
}
```

## Database Schema

### InvoiceDuplicateAlert Table
```sql
{
  id: UUID PRIMARY KEY,
  tenantId: UUID,
  originalInvoiceId: UUID,      -- older invoice
  duplicateInvoiceId: UUID,     -- potentially new duplicate
  similarityScore: DECIMAL,     -- 0-100
  timeDifferenceMinutes: INT,
  matchedFields: JSON[],        -- ["client", "montant_TTC", ...]
  alertLevel: ENUM['critical', 'high', 'medium', 'low'],
  aiAnalysis: TEXT,             -- AI explanation
  status: ENUM['pending', 'reviewed', 'false_positive'],
  reviewedBy: UUID,             -- user ID
  reviewedAt: TIMESTAMP,
  reviewNote: TEXT,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP
}
```

## Workflow Example

### Step 1: Convert Quote → Invoice (Auto-Detection)
Frontend calls:
```javascript
POST /api/invoices
{
  customerId: "cust-123",
  items: [...],
  totalTTC: 1500.00
}
```

Backend response (immediate):
```json
{ "id": "inv-100", "status": "draft" }
```

### Step 2: Backend Check (Background)
- Fetches last 48h invoices for customer
- Calls ML service
- Finds similar invoice (92% match)
- Creates alert: `{ status: "pending", alertLevel: "high" }`

### Step 3: Accountant Reviews
Next day, accountant opens invoices module:
```javascript
GET /api/invoices/alerts?status=pending
```

Sees:
- Alert: Invoice `INV-100` matches `INV-098` (92%)
- Time gap: 45 minutes
- Risk: HIGH

### Step 4: Action
Accountant reviews and updates:
```javascript
PATCH /api/invoices/alerts/alert-123
{
  "action": "confirmed_duplicate",
  "reviewNote": "Customer called, confirmed accidental duplicate"
}
```

Result:
- Alert marked as `reviewed`
- Invoice `INV-100` automatically `cancelled`
- Accounting records cleaned

## Configuration

### Environment Variables
```bash
# .env
ML_SERVICE_URL=http://localhost:8001

# Python microservice runs on port 8001
# Start it separately:
cd AI/DuplicateDetection
python -m uvicorn app.main:app --port 8001
```

### Similarity Threshold
Default: 60% (in `invoice-duplicate-client.service.ts`)
```typescript
const response = await axios.post(`${ML_SERVICE_URL}/check`, {
  new_invoice: toMLFormat(newInvoice),
  candidates: candidates.map(toMLFormat),
  threshold: 60,  // ← Adjust here (0-100)
});
```

## Features

✅ **Fully Automated** — No manual intervention required for detection
✅ **Non-Blocking** — Detection runs in background, doesn't slow responses
✅ **Intelligent** — Combines text + numeric analysis
✅ **Risk-Aware** — Alert levels based on ML score + time gap
✅ **Auditable** — All alerts logged, reviewedBy tracked
✅ **Explainable** — AI provides detailed analysis for each alert
✅ **Low-Cost** — Local ML (TF-IDF), no expensive APIs
✅ **Accurate** — Pre-trained model auto-updates on each invoice

## Troubleshooting

### Alerts Not Appearing?
1. Verify Python ML service is running on `:8001`
2. Check backend logs for `[DUPLICATE]` messages
3. Ensure new invoice has previous invoices to compare against

### Too Many False Positives?
- Increase `threshold` in `invoice-duplicate-client.service.ts` (default: 60 → try 75)

### ML Service Not Trained?
- Restart backend (auto-trains on startup)
- Manually call: `POST http://localhost:8001/fit` with invoice list

