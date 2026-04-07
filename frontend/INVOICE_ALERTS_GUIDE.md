# Frontend Invoice Alerts Component — Complete Guide

## What Was Created

### Files Added:
1. **frontend/src/app/core/services/invoice-alert.service.ts** — Service for API communication
2. **frontend/src/app/features/invoices/invoice-alerts/** — Full component with TS, HTML, SCSS

### Files Modified:
1. **frontend/src/app/app.routes.ts** — Added new route `/invoices/alerts/view`
2. **frontend/src/app/features/invoices/invoices.component.html** — Added alerts button
3. **frontend/src/app/features/invoices/invoices.component.ts** — Added navigation method
4. **frontend/src/app/features/invoices/invoices.component.scss** — Styled alerts button

## How to Access

### From Invoices Page:
1. Go to **Factures** (Invoices)
2. Click the red **🚨 Alertes** button in the top right
3. You'll be taken to `/invoices/alerts/view`

### Direct URL:
```
http://localhost:4200/invoices/alerts/view
```

## Alerts Page Features

### Panel 1: Filters (Top Section)
- **Statut**: Filter by pending/reviewed/false positive
- **Niveau d'alerte**: Filter by critical/high/medium/low
- **Trier par**: Sort by creation date, similarity score, or alert level
- **Ordre**: Ascending or descending

### Panel 2: Alerts List (Main Section)
Each alert shows:
- ✅ **Alert Level Icon** — Visual indicator (🔴🟠🟡🟢)
- 📊 **Similarity Score** — ML score with visual bar (0-100%)
- ⏱️ **Time Difference** — Gap between creations in minutes
- 🔗 **Matched Fields** — Which fields matched (client, montant_TTC, etc.)
- 🤖 **AI Analysis** — Detailed explanation from the ML model
- 📋 **Invoice Comparison** — Side-by-side original vs duplicate
- 📝 **Review Status** — Shows if already reviewed

### Panel 3: Actions
For pending alerts:
- Click **✅ Examiner l'alerte** button

### Modal: Review Alert
Two options:
1. **✅ Confirmer le doublon** — Marks duplicate invoice as cancelled
2. **❌ Faux positif** — Dismisses alert (not a real duplicate)

Optional: Add review notes explaining your decision

## Component Architecture

### Service (invoice-alert.service.ts)
```typescript
// Get alerts with filters
getAlerts(filters?: {
  status?: 'pending' | 'reviewed' | 'false_positive',
  alertLevel?: 'critical' | 'high' | 'medium' | 'low',
  sortBy?: string,
  sortOrder?: 'ASC' | 'DESC'
}): Observable<InvoiceDuplicateAlert[]>

// Review an alert
reviewAlert(alertId, action, reviewNote)
```

### Component (invoice-alerts.component.ts)
**Class Methods:**
- `loadAlerts()` — Fetch alerts from API
- `openReviewModal()` — Show review dialog
- `submitReview()` — Send review action to backend
- `getAlertLevelColor()` — Color coding for alert levels
- `getAlertLevelIcon()` — Icon rendering

**Properties:**
- `alerts` — All loaded alerts
- `selectedStatus` — Current filter status
- `selectedAlertLevel` — Current filter level
- `showReviewModal` — Modal visibility state

## Data Models

### InvoiceDuplicateAlert Interface
```typescript
{
  id: string;
  tenantId: string;
  originalInvoiceId: string;
  duplicateInvoiceId: string;
  similarityScore: number;              // 0-100
  timeDifferenceMinutes: number;
  matchedFields: string[];              // ["client", "montant_TTC", ...]
  alertLevel: 'critical' | 'high' | 'medium' | 'low';
  aiAnalysis: string;                   // AI explanation text
  status: 'pending' | 'reviewed' | 'false_positive';
  reviewedBy?: string;                  // User UUID
  reviewedAt?: Date;
  reviewNote?: string;
  createdAt: Date;
  updatedAt: Date;
  originalInvoice?: Invoice;            // Full invoice object
  duplicateInvoice?: Invoice;           // Full invoice object
}
```

## Styling

### Color Scheme
- **Critical** (🔴): #dc2626 (Red)
- **High** (🟠): #ff7f50 (Orange)
- **Medium** (🟡): #fbbf24 (Yellow)
- **Low** (🟢): #10b981 (Green)

### Responsive Design
- Desktop: Full grid layout
- Tablet/Mobile: Single column, stacked elements
- Modal adapts to screen size

## User Flow

### Step 1: Create Invoice
User creates/converts invoice → Backend checks duplicates

### Step 2: Alert Generated
If similar invoice found → Alert created in database with pending status

### Step 3: Accountant Reviews
Next day, accountant:
1. Navigates to Invoices → Click 🚨 Alertes
2. Sees list of pending alerts filtered by level/status
3. Clicks "Examiner l'alerte" on an alert

### Step 4: Make Decision
Modal opens showing:
- Both invoices side-by-side
- Similarity score
- AI explanation
- Option to confirm or reject

### Step 5: Action Recorded
If confirmed:
- Alert marked as `reviewed`
- Duplicate invoice marked as `cancelled`
- Notes saved for audit trail

## Tips & Features

✅ **Auto-Refresh** — Alerts page reloads after review
✅ **Status Badges** — Visual status indicators (pending/reviewed/false positive)
✅ **AI Explanations** — Readable AI analysis for each duplicate
✅ **Time Tracking** — See exactly how far apart invoices were created
✅ **Field Matching** — Know which specific fields matched
✅ **Side-by-Side Compare** — Easy invoice comparison
✅ **Mobile Responsive** — Works on any device
✅ **Accessibility** — ARIA labels, keyboard navigation

## Testing

### Test Scenario 1: View Pending Alerts
1. Go to /invoices/alerts/view
2. Filter status = "pending"
3. Should see alerts with red 🚨 icon

### Test Scenario 2: Confirm Duplicate
1. Click "Examiner l'alerte"
2. Select "✅ Confirmer le doublon"
3. Add note: "Duplicate confirmed, user called"
4. Click "Valider"
5. Modal closes, page reloads
6. Alert shows status = reviewed

### Test Scenario 3: Mark as False Positive
1. Click "Examiner l'alerte"
2. Select "❌ Faux positif"
3. Add note: "Different customers, just similar amounts"
4. Click "Valider"
5. Alert dismissed

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

All modern browsers fully supported.

---

**Ready to go!** The frontend is fully integrated and ready to display invoice duplicate alerts.
