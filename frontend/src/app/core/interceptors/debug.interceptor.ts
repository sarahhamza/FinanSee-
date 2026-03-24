import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export const debugInterceptor: HttpInterceptorFn = (req, next) => {
  const isImportRequest = req.url.includes('/products/import') || req.url.includes('/suppliers/import');
  const isJoinRequest = req.url.includes('join-requests');
  const isQuotesRequest = req.url.includes('/quotes');
  
  if (isImportRequest || isQuotesRequest) {
    console.log('[📤 API REQUEST]', {
      method: req.method,
      url: req.url,
      headers: Array.from(req.headers.keys()).reduce((acc, key) => {
        acc[key] = req.headers.get(key);
        return acc;
      }, {} as any),
      hasAuth: req.headers.has('Authorization'),
      token: req.headers.get('Authorization')?.substring(0, 50) + '...' || 'NO TOKEN',
      timestamp: new Date().toISOString()
    });
  }

  if (isJoinRequest) {
    console.log('[🔵 API REQUEST]', {
      method: req.method,
      url: req.url,
      body: req.body,
      timestamp: new Date().toISOString()
    });
  }

  return next(req).pipe(
    tap({
      next: (event: any) => {
        if ((isImportRequest || isJoinRequest || isQuotesRequest) && event.body) {
          console.log('[✅ API RESPONSE]', {
            status: event.status,
            body: event.body,
            timestamp: new Date().toISOString()
          });
        }
      },
      error: (error: any) => {
        if (isImportRequest || isQuotesRequest) {
          console.error('[❌ REQUEST ERROR]', {
            status: error.status,
            statusText: error.statusText,
            error: error.error,
            message: error.message,
            url: error.url,
            timestamp: new Date().toISOString()
          });
        }
        if (isJoinRequest) {
          console.error('[❌ API ERROR]', {
            status: error.status,
            statusText: error.statusText,
            error: error.error,
            message: error.message,
            timestamp: new Date().toISOString()
          });
        }
      }
    })
  );
};
