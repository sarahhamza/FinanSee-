
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TenantService } from '../../../core/services/tenant.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  showPassword = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private tenantService: TenantService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false],
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  goBack() {
    this.router.navigate(['/']);
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }

  goToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

  goToInfo(topic: string) {
    this.router.navigate(['/info', topic]);
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    
    this.loading = true;
    this.errorMessage = '';
    
    const { email, password, rememberMe } = this.loginForm.value;
    
    this.authService.login(email, password, !!rememberMe).subscribe({
      next: (response) => {
        const storage = rememberMe ? localStorage : sessionStorage;
        const otherStorage = rememberMe ? sessionStorage : localStorage;

        otherStorage.removeItem('access_token');
        otherStorage.removeItem('refresh_token');
        otherStorage.removeItem('user');

        storage.setItem('access_token', response.accessToken);
        if (response.refreshToken) {
          storage.setItem('refresh_token', response.refreshToken);
        }
        storage.setItem('user', JSON.stringify(response.user));
        
        // Charger les tenants du nouvel utilisateur
        this.tenantService.loadUserTenants().subscribe({
          next: () => {
            this.loading = false;
            // Rediriger vers /home après connexion réussie
            this.router.navigate(['/home']);
          },
          error: (err) => {
            console.error('Error loading tenants:', err);
            this.loading = false;
            // Rediriger quand même vers /home
            this.router.navigate(['/home']);
          }
        });
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = this.extractErrorMessage(error);
        console.error('Login error:', error);
      }
    });
  }

  private extractErrorMessage(error: any): string {
    const apiError = error?.error;

    if (typeof apiError?.error === 'string') {
      return apiError.error;
    }

    if (typeof apiError?.error?.message === 'string') {
      return apiError.error.message;
    }

    if (typeof apiError?.message === 'string') {
      return apiError.message;
    }

    return 'Une erreur est survenue lors de la connexion';
  }
}
