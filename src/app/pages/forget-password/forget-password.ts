import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './forget-password.html'
})
export class ForgotPasswordComponent {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  currentYear = new Date().getFullYear();

  loading = false;

  forgotPasswordForm = this.fb.group({
    username: [
      '',
      [Validators.required]
    ]
  });

  resetPassword(): void {
    if (this.forgotPasswordForm.invalid || this.loading) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    const username = this.forgotPasswordForm.value.username?.trim();

    if (!username) {
      return;
    }

    this.loading = true;

    this.authService.forgetPassword(username).subscribe({
      next: (response) => {
        this.loading = false;

        this.snackBar.open(
          'Please check your email for the password reset instructions.',
          'Close',
          {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          }
        );
      },

      error: (error) => {
        this.loading = false;

        this.snackBar.open(
          'Please enter a valid username.',
          'Close',
          {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          }
        );
      }
    });
  }
}