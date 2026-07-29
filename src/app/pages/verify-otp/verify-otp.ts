import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './verify-otp.html'
})
export class VerifyOtp {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  otp = '';
  loading = false;

  verifyOTP(): void {

    if (this.otp.trim().length !== 5) {
      alert('Please enter a valid 5-digit verification code.');
      return;
    }

    this.loading = true;

    this.authService.verifyOTP(this.otp).subscribe({

      next: (response: any) => {

        this.loading = false;

        console.log('OTP Response:', response);

        /**
         * Save session if backend returns anything new
         */
        this.authService.saveSession(response);

        /**
         * Restore username
         */
        const username = sessionStorage.getItem('username');

        if (username) {
          localStorage.setItem('username', username);
        }

        sessionStorage.removeItem('username');
        sessionStorage.removeItem('userId');

        console.log('Auth Key:', localStorage.getItem('authKey'));
        console.log('TFA Token:', localStorage.getItem('tfaToken'));

        this.router.navigate(['/dashboard']);

      },

      error: (err) => {

        this.loading = false;

        console.error('OTP Verification Error', err);

        alert('Invalid verification code.');

      }

    });

  }

  resendCode(): void {

    this.loading = true;

    this.authService.resendOTP().subscribe({

      next: () => {

        this.loading = false;

        alert('A new verification code has been sent.');

      },

      error: (err) => {

        this.loading = false;

        console.error(err);

        alert('Unable to resend verification code.');

      }

    });

  }

}