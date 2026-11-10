import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  const authKey = localStorage.getItem('authKey');
  const tfaToken = localStorage.getItem('tfaToken');

  const isForgotPasswordRequest =
    req.url.includes('/password/forgot-password');

  const headers: Record<string, string> = {
    'Fineract-Platform-TenantId': 'default'
  };

  // Only add authentication headers to authenticated requests
  if (!isForgotPasswordRequest) {

    if (authKey) {
      headers['Authorization'] = `Basic ${authKey}`;
    }

    if (tfaToken) {
      headers['Fineract-Platform-TFA-Token'] = tfaToken;
    }
  }

  const authReq = req.clone({
    setHeaders: headers
  });

  loadingService.show();

  return next(authReq).pipe(
    finalize(() => loadingService.hide())
  );
};