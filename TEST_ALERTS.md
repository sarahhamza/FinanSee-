# Test Alerts API

## Steps to Debug 

1. **Check Database** - Are there any alerts?
```sql
SELECT COUNT(*) FROM invoice_duplicate_alerts;
SELECT * FROM invoice_duplicate_alerts LIMIT 5;
```

2. **Test API directly** (http://localhost:3000/api/invoices/alerts):
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/invoices/alerts
```

3. **Check Frontend Console** (F12 → Console):
- Look for any errors
- Check Network tab for `/invoices/alerts` requests
- Look for response data

4. **Verify Service URL**:
- Should be: `${environment.apiUrl}/invoices/alerts`
- Check environment.ts for correct apiUrl

5. **Verify Status Filter**:
- Frontend sends: `status=pending`
- Backend receives in query param

6. **Check Change Detection**:
- After action (accept/delete), should call `loadAlerts()` to refresh

## Common Issues

- ❌ Empty alerts list = no duplicates detected yet (create 2 similar invoices)
- ❌ Data not showing = API error (check console)
- ❌ Buttons disabled = actioningAlertId is set (check console log)
- ❌ Status not updating = loadAlerts() not called after action

