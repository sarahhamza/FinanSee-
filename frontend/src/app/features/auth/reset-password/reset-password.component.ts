import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Réinitialiser votre mot de passe</h2>
        
        <div *ngIf="!tokenValid && !loading" class="error-message">
          <p>Le lien de réinitialisation est invalide ou a expiré.</p>
          <a routerLink="/forgot-password" class="link">Demander un nouveau lien</a>
        </div>

        <form *ngIf="tokenValid && !success" [formGroup]="resetForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="password">Nouveau mot de passe</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="Entrez votre nouveau mot de passe"
              [class.error]="resetForm.get('password')?.invalid && resetForm.get('password')?.touched"
            />
            <div *ngIf="resetForm.get('password')?.invalid && resetForm.get('password')?.touched" class="error-text">
              <span *ngIf="resetForm.get('password')?.errors?.['required']">Le mot de passe est requis</span>
              <span *ngIf="resetForm.get('password')?.errors?.['minlength']">Le mot de passe doit contenir au moins 8 caractères</span>
            </div>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirmer le mot de passe</label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              placeholder="Confirmez votre nouveau mot de passe"
              [class.error]="resetForm.get('confirmPassword')?.invalid && resetForm.get('confirmPassword')?.touched"
            />
            <div *ngIf="resetForm.get('confirmPassword')?.invalid && resetForm.get('confirmPassword')?.touched" class="error-text">
              <span *ngIf="resetForm.get('confirmPassword')?.errors?.['required']">La confirmation est requise</span>
            </div>
            <div *ngIf="resetForm.errors?.['passwordMismatch'] && resetForm.get('confirmPassword')?.touched" class="error-text">
              Les mots de passe ne correspondent pas
            </div>
          </div>

          <div *ngIf="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <button type="submit" [disabled]="resetForm.invalid || loading" class="btn-submit">
            <span *ngIf="!loading">Réinitialiser le mot de passe</span>
            <span *ngIf="loading">Réinitialisation en cours...</span>
          </button>
        </form>

        <div *ngIf="success" class="success-message">
          <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
          <h3>Mot de passe réinitialisé avec succès !</h3>
          <p>Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
          <button (click)="goToLogin()" class="btn-primary">Se connecter</button>
        </div>

        <div class="links">
          <a routerLink="/login" class="link">Retour à la connexion</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem;
    }

    .auth-card {
      background: white;
      padding: 2.5rem;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      max-width: 450px;
      width: 100%;
    }

    h2 {
      color: #333;
      margin: 0 0 1.5rem 0;
      font-size: 1.75rem;
      text-align: center;
    }

    h3 {
      color: #333;
      margin: 1rem 0 0.5rem 0;
      font-size: 1.5rem;
      text-align: center;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #333;
      font-weight: 500;
      font-size: 0.95rem;
    }

    input {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }

    input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    input.error {
      border-color: #f44336;
    }

    .error-text {
      color: #f44336;
      font-size: 0.85rem;
      margin-top: 0.25rem;
    }

    .error-message {
      background-color: #ffebee;
      color: #c62828;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      text-align: center;
    }

    .success-message {
      text-align: center;
      padding: 1rem 0;
    }

    .checkmark {
      width: 80px;
      height: 80px;
      margin: 0 auto 1rem;
    }

    .checkmark-circle {
      stroke-dasharray: 166;
      stroke-dashoffset: 166;
      stroke-width: 2;
      stroke: #4caf50;
      animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }

    .checkmark-check {
      transform-origin: 50% 50%;
      stroke-dasharray: 48;
      stroke-dashoffset: 48;
      stroke-width: 3;
      stroke: #4caf50;
      animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
    }

    @keyframes stroke {
      100% {
        stroke-dashoffset: 0;
      }
    }

    .btn-submit, .btn-primary {
      width: 100%;
      padding: 0.875rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      margin-top: 1rem;
    }

    .btn-submit:hover:not(:disabled), .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .btn-submit:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .links {
      text-align: center;
      margin-top: 1.5rem;
    }

    .link {
      color: #667eea;
      text-decoration: none;
      font-size: 0.95rem;
      transition: color 0.3s ease;
    }

    .link:hover {
      color: #764ba2;
      text-decoration: underline;
    }
  `]
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  loading = false;
  success = false;
  tokenValid = true;
  errorMessage = '';
  token = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.token = this.route.snapshot.queryParams['token'];
    
    if (!this.token) {
      this.tokenValid = false;
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.loading = true;
      this.errorMessage = '';

      this.authService.resetPassword(this.token, this.resetForm.value.password)
        .subscribe({
          next: (response) => {
            this.loading = false;
            this.success = true;
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = error.error?.error || 'Une erreur est survenue lors de la réinitialisation';
          }
        });
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
