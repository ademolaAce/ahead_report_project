
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';

import { LoadingService } from '../services/loading';
import { environment } from '../../../environment/environment.development';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  const sessionId = sessionStorage.getItem('session_id');

  const isLoginRequest = req.url.includes('/authentication');
  const isForgotPasswordRequest = req.url.includes('/password/forgot-password');

  const headers: Record<string, string> = {
    'Fineract-Platform-TenantId': 'default',
    'X-API-Key': environment.apiKey,
    'Content-Type': 'application/json',
  };

  if (!isLoginRequest && !isForgotPasswordRequest && sessionId) {
    headers['X-Session-ID'] = sessionId;
  }

  const authReq = req.clone({
    setHeaders: headers,
  });

  loadingService.show();

  return next(authReq).pipe(
    finalize(() => loadingService.hide())
  );
};
