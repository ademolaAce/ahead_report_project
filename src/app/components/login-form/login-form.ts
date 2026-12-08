
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../services/auth';
import { AuthInterface } from '../../interface/auth-interface';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  loading = false;
  hidden = false;

  loginForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(6),
      ],
    }),
  });

  onSubmit(): void {
    if (this.loginForm.invalid || this.loading) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.hidden = false;

    const { username, password } = this.loginForm.getRawValue();

    this.authService.login({ username, password }).subscribe({
      next: (response: AuthInterface) => {
        this.loading = false;

        console.log('Authentication successful:', response);

        if (response.data.isTwoFactorAuthenticationRequired) {
          this.router.navigate(['/verify']);
          return;
        }
        
        this.authService.saveSession(response.data);
        // Navigate only after successful authentication
        this.router.navigate(['/dashboard']);
      },

      error: (error: unknown) => {
        this.loading = false;
        this.hidden = true;

        const message =
          error instanceof Error
            ? error.message
            : 'Unable to complete login. Please try again.';

        console.error('Authentication failed:', error);

        this.snackBar.open(message, 'Close', {
          duration: 4000,
        });
      },
    });
  }
}
