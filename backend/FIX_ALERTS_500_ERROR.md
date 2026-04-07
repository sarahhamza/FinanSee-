# Fix for 500 Error on Invoice Alerts Endpoint

## Issue Found
The query parameter handling in `getDuplicateAlerts()` was forcing `status='pending'` as default, which caused issues when the frontend tried to fetch without specifying a status.

## Fix Applied
**File:** `backend/src/controllers/invoice.controller.ts` (line 274)

**Change:**
```typescript
// BEFORE (Wrong - always forces pending status)
const { status = 'pending', alertLevel, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
if (status) where.status = status; // Always adds 'pending' to filter

// AFTER (Correct - only filters if provided)
const { status, alertLevel, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
if (status && status !== '') where.status = status;  // Only filters if explicitly provided
if (alertLevel && alertLevel !== '') where.alertLevel = alertLevel;
```

## Steps to Apply Fix

### 1. Rebuild Backend
```bash
cd "c:\Users\DELL\Desktop\glsi4\projet de dev 2\backend"
npm run build
```

Or run the batch script:
```
compile.bat
```

### 2. Restart Backend Server
Kill the current backend process and restart:
```bash
npm start dev
```

### 3. Test in Browser
Navigate to:
```
http://localhost:4200/invoices/alerts/view
```

You should now see:
- ✅ Alerts loading correctly
- ✅ No 500 error
- ✅ Empty state if no alerts exist
- ✅ Filters work properly

## Expected Behavior After Fix

| Scenario | Expected Result |
|----------|-----------------|
| First load (no alerts) | Empty state message |
| With pending alerts | Cards displayed with filters |
| Filter by status | Only matching alerts shown |
| Filter by level | Color-coded alerts |
| Review alert | Modal opens |

## API Endpoint Now Works

```
GET /api/invoices/alerts?status=pending&sortBy=createdAt&sortOrder=DESC
```

Response (200 OK):
```json
[
  {
    "id": "alert-uuid",
    "tenantId": "tenant-uuid",
    "originalInvoiceId": "inv-001",
    "duplicateInvoiceId": "inv-002",
    "similarityScore": 92.5,
    "alertLevel": "high",
    "status": "pending",
    ...
  }
]
```

## If Still Getting 500 Error

Check backend logs for:
```
Error fetching duplicate alerts:
```

Common causes:
1. **Missing database migration** — Run migrations first
2. **Model association issue** — Check if InvoiceDuplicateAlert table exists
3. **Auth token invalid** — Include valid Bearer token

## Verification

After rebuild, test with curl:
```bash
curl -X GET "http://localhost:3000/api/invoices/alerts" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "X-Tenant-Id: YOUR_TENANT_ID"
```

Should return either:
- ✅ `[]` (empty array, no alerts yet)
- ✅ Array of alert objects
- ❌ Not `500 Internal Server Error`

## Next Steps
1. Rebuild backend
2. Restart server
3. Reload frontend (ctrl+F5)
4. Navigate to `/invoices/alerts/view`
5. Should now load without errors!

---

**Fix Status:** ✅ Applied to controller
**Next Action:** Rebuild & restart backend server
