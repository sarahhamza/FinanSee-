import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('access_token');
  const currentTenantId = localStorage.getItem('currentTenantId');
  
  const isQuotesRequest = req.url.includes('/quotes');
  const isImportRequest = req.url.includes('/products/import') || req.url.includes('/suppliers/import');
  
  let headers: any = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (currentTenantId) {
    headers['X-Tenant-Id'] = currentTenantId;
  }
  
  if ((isQuotesRequest || isImportRequest) && !token) {
    console.warn('[🔐 AUTH WARNING]', {
      url: req.url,
      hasToken: !!token,
      localStorageKeys: Object.keys(localStorage),
      message: 'NO ACCESS TOKEN - User may not be logged in'
    });
  }
  
  if (Object.keys(headers).length > 0) {
    if (req.url.includes('/products/import') || req.url.includes('/suppliers/import') || isQuotesRequest) {
      console.log('[🔐 AUTH INTERCEPTOR]', {
        token: token ? token.substring(0, 50) + '...' : 'NO TOKEN',
        tenantId: currentTenantId,
        url: req.url
      });
    }
    
    req = req.clone({
      setHeaders: headers
    });
  } else if (req.url.includes('/products/import') || req.url.includes('/suppliers/import') || isQuotesRequest) {
    console.warn('[⚠️ NO AUTH HEADERS]', {
      url: req.url,
      localStorage: Object.keys(localStorage)
    });
  }

  return next(req);
};
