import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { UserInterface } from '../interface/user-interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly baseUrl = 'https://demobox.aheadbanker.com/fineract-provider/api/v1';

  /**
   *Headers for HTTP requests
   */
  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Fineract-Platform-TenantId': 'default'
  });

  login(credentials: {username: string; password: string}): Observable<UserInterface> {
    return this.http.post<UserInterface>
    (
      `${this.baseUrl}/authentication`, 
      credentials,
      {headers: this.headers}
    );
  }


  getTwoFactorMethods(): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/twofactor`,
      {headers: this.headers}
    );
  }

  requestOTP(): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/twofactor?deliveryMethod=email&extendedToken=false`,
      {
        deliveryMethod: 'email',
        extendedToken: false
      },
      {
        headers: this.headers
      }
    );
  }

  verifyOTP(otp: string): Observable<any> {

    return this.http.post(
      `${this.baseUrl}/twofactor/validate?token=${otp}`,
      {},
      {
        headers: this.headers
      }
    );

  }

  resendOTP(): Observable<any> {
    return this.requestOTP();
  }

  /**
   * Save authenticated session
   */
  saveSession(response: any): void {
  if (response.base64EncodedAuthenticationKey) {
    localStorage.setItem('authKey', response.base64EncodedAuthenticationKey);}

  if (response.token) {
    localStorage.setItem('tfaToken', response.token);}

  if (response.username) {
    localStorage.setItem('username', response.username);}
}

  logout(): void {

    localStorage.removeItem('authKey');
    localStorage.removeItem('tfaToken');
    localStorage.removeItem('username');

    sessionStorage.removeItem('username');
    sessionStorage.removeItem('userId');

    this.router.navigate(['/']);

  }

   forgetPassword(username: string) {
    return this.http.post(
      `${this.baseUrl}/password/forgot-password`,
      {
        username
      },
      {
        headers: this.headers
      }
    );
  }

  /**
   * Authentication Key
   */
  getToken(): string | null {
    return localStorage.getItem('authKey');
  }

  /**
   * Two Factor Token
   */
  getTfaToken(): string | null {
    return localStorage.getItem('tfaToken');
  }

  /**
   * Username
   */
  getUserName(): string | null {
    return localStorage.getItem('username');
  }

  /**
   * Logged In
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}