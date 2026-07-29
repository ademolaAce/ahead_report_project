import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth';
import { UserInterface } from '../../interface/user-interface';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private snackBar = inject(MatSnackBar);

  loading = false;
  hidden = false;

  loginForm = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.hidden = false;

    const credentials = this.loginForm.getRawValue() as {
      username: string;
      password: string;
    };

    this.authService.login(credentials).subscribe({
      next: (response: UserInterface) => {
        // console.log('Login Response:', response);
        this.loading = false;
        this.authService.saveSession(response); // Save Authentication
        sessionStorage.setItem('username', response.username); //Save user for OTP page

        //  * Two Factor Authentication
        if (response.isTwoFactorAuthenticationRequired) {
          this.authService.requestOTP().subscribe({
            next: (otpResponse) => {
              this.snackBar.open(`Code sent to ${otpResponse.deliveryMethod.target}`, 'Close', {
                duration: 5000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['success-snackbar'],
              });

              this.router.navigate(['/verify']);
            },
            error: (err) => {
              this.snackBar.open('Unable to send verification code.', 'Close', {
                duration: 5000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['error-snackbar'],
              });
            },
          });
          return;
        }
        this.router.navigate(['/dashboard']);
      },

      error: (err) => {
        this.loading = false;
        this.snackBar.open('Invalid login credentials', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar'],
        });
      },
    });
  }
}
