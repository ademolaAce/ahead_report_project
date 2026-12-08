import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, throwError } from 'rxjs';

import { AuthInterface, UserData } from '../interface/auth-interface';
import { environment } from '../../../environment/environment.development';

export interface AuthenticationErrorResponse {
  message?: string;
  errors?: {
    defaultUserMessage?: string;
    developerMessage?: string;
    detail?: string;
  };
  success?: boolean;
}

export interface SessionData {
  session_id?: string;
  username?: string;
  userId?: string;
  officeId?: string;
  officeName?: string;
}

const STORAGE_KEYS = {
  username: 'username',
  sessionId: 'session_id',
  userId: 'userId',
} as const;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly baseUrl = environment.apiGatewayUrl;

  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
    "Fineract-Platform-TenantId": 'default',
    'X-API-key': environment.apiKey,
  });

  login({
    username,
    password,
  }: {
    username: string;
    password: string;
  }): Observable<AuthInterface> {
    return this.http
      .post<AuthInterface>(
        `${this.baseUrl}/authentication`,
        { username, password },
        { headers: this.headers }
      )
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.message || 'Login failed');
          }

          const authData = response.data;
          if (!authData?.session_id || !authData?.userId) {
            throw new Error('Invalid authentication response.');
          }

          return response;
        }),
        catchError((error: unknown) =>
          throwError(() => this.handleError(error))
        )
      );
  }

  forgetPassword(username: string): Observable<unknown> {
    return this.http
      .post(
        `${this.baseUrl}/password/forgot-password`,
        { username },
        { headers: this.headers }
      )
      .pipe(
        catchError((error: unknown) =>
          throwError(() => this.handleError(error))
        )
      );
  }

  getTwoFactorMethods(): Observable<unknown> {
    return this.http
      .get(`${this.baseUrl}/twofactor`, { headers: this.headers })
      .pipe(
        catchError((error: unknown) =>
          throwError(() => this.handleError(error))
        )
      );
  }

  requestOTP(): Observable<unknown> {
    const params = new HttpParams()
      .set('deliveryMethod', 'email')
      .set('extendedToken', 'false');

    return this.http
      .post(`${this.baseUrl}/twofactor`, null, {
        headers: this.headers,
        params,
      })
      .pipe(
        catchError((error: unknown) =>
          throwError(() => this.handleError(error))
        )
      );
  }

  verifyOTP(otp: string): Observable<unknown> {
    const params = new HttpParams().set('token', otp);

    return this.http
      .post(`${this.baseUrl}/twofactor/validate`, null, {
        headers: this.headers,
        params,
      })
      .pipe(
        catchError((error: unknown) =>
          throwError(() => this.handleError(error))
        )
      );
  }

  resendOTP(): Observable<unknown> {
    return this.requestOTP();
  }

  saveSession(AuthData: UserData): void {

    if (AuthData.username) {
      localStorage.setItem(STORAGE_KEYS.username, AuthData.username);
    }
    if (AuthData.session_id) {
      sessionStorage.setItem(STORAGE_KEYS.sessionId, AuthData.session_id);
    }
    if (AuthData.userId !== undefined && AuthData.userId !== null) {
      sessionStorage.setItem(STORAGE_KEYS.userId, String(AuthData.userId));
    }
  }

    getSessionId(): string | null {
    return sessionStorage.getItem(STORAGE_KEYS.sessionId);
  } 

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.username);
    sessionStorage.removeItem(STORAGE_KEYS.sessionId);
    sessionStorage.removeItem(STORAGE_KEYS.userId);

    this.router.navigate(['/']);
  }

  getUserName(): string | null {
    return localStorage.getItem(STORAGE_KEYS.username);
  }

  isLoggedIn(): boolean {
    return !!this.getSessionId();
  }


  private handleError(error: unknown): Error {
    if (error instanceof HttpErrorResponse) {
      // status 0 = network failure or CORS block; there is no response body.
      if (error.status === 0) {
        return new Error(
          'Unable to reach the server. Check your connection and try again.'
        );
      }

      const body = error.error as AuthenticationErrorResponse | null;

      const message =
        body?.errors?.defaultUserMessage ||
        body?.errors?.developerMessage ||
        body?.errors?.detail ||
        body?.message ||
        error.message ||
        'Unable to complete authentication request.';

      return new Error(message);
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error('An unexpected error occurred.');
  }
}