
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

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    
    this.loading = true;
    this.errorMessage = '';
    
    const { email, password } = this.loginForm.value;
    
    this.authService.login(email, password).subscribe({
      next: (response) => {
        // Sauvegarder le token et les informations utilisateur
        localStorage.setItem('access_token', response.accessToken);
        if (response.refreshToken) {
          localStorage.setItem('refresh_token', response.refreshToken);
        }
        localStorage.setItem('user', JSON.stringify(response.user));
        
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
        this.errorMessage = error.error?.error || 'Une erreur est survenue lors de la connexion';
        console.error('Login error:', error);
      }
    });
  }
}
