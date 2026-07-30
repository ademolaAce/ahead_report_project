import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './verify-otp.html',
})
export class VerifyOtp {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private snackBar = inject(MatSnackBar);

  otp = '';
  loading = false;

  verifyOTP(): void {
    if (this.otp.trim().length !== 5) {
      this.snackBar.open(
        'Please enter the 5-digit verification code sent to your email.',
        'Close',
        {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['success-snackbar'],
        },
      );
      return;
      
    }

    this.loading = true;

    this.authService.verifyOTP(this.otp).subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log('OTP Response:', response);
        this.authService.saveSession(response); //Save session if backend returns anything new
        const username = sessionStorage.getItem('username'); //Store username

        if (username) {
          localStorage.setItem('username', username);
        }

        sessionStorage.removeItem('username');
        sessionStorage.removeItem('userId');

        this.router.navigate(['/dashboard']);
      },

      error: (err) => {
        this.loading = false;
        // console.error('OTP Verification Error', err);
        this.snackBar.open('Invalid verification code.', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar'],
        });
      },
    });
  }

  resendCode(): void {
    this.loading = true;
    this.authService.resendOTP().subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('A new verification code has been sent.', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar'],
        });
      },

      error: (err) => {
        this.loading = false;
        // console.error(err);
        this.snackBar.open('Unable to resend verification code.', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar'],
        });
      },
    });
  }
}
