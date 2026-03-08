import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Mot de passe oublié</h2>
        
        <p *ngIf="!submitted" class="description">
          Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>

        <form *ngIf="!submitted" [formGroup]="forgotForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Adresse email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="votre.email@example.com"
              [class.error]="forgotForm.get('email')?.invalid && forgotForm.get('email')?.touched"
            />
            <div *ngIf="forgotForm.get('email')?.invalid && forgotForm.get('email')?.touched" class="error-text">
              <span *ngIf="forgotForm.get('email')?.errors?.['required']">L'email est requis</span>
              <span *ngIf="forgotForm.get('email')?.errors?.['email']">L'email n'est pas valide</span>
            </div>
          </div>

          <div *ngIf="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <button type="submit" [disabled]="forgotForm.invalid || loading" class="btn-submit">
            <span *ngIf="!loading">Envoyer le lien</span>
            <span *ngIf="loading">Envoi en cours...</span>
          </button>
        </form>

        <div *ngIf="submitted" class="success-message">
          <svg class="mail-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <h3>Email envoyé !</h3>
          <p>Si votre email est enregistré, vous recevrez un lien de réinitialisation dans quelques minutes.</p>
          <p class="small">Vérifiez également votre dossier spam.</p>
        </div>

        <div class="links">
          <a routerLink="/login" class="link">Retour à la connexion</a>
          <span class="separator">•</span>
          <a routerLink="/register" class="link">Créer un compte</a>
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
      margin: 0 0 1rem 0;
      font-size: 1.75rem;
      text-align: center;
    }

    h3 {
      color: #333;
      margin: 1rem 0 0.5rem 0;
      font-size: 1.5rem;
      text-align: center;
    }

    .description {
      color: #666;
      text-align: center;
      margin-bottom: 1.5rem;
      line-height: 1.5;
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

    .mail-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 1rem;
      color: #667eea;
    }

    .small {
      font-size: 0.9rem;
      color: #999;
    }

    .btn-submit {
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

    .btn-submit:hover:not(:disabled) {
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

    .separator {
      margin: 0 0.5rem;
      color: #ccc;
    }
  `]
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.forgotForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      this.authService.forgotPassword(this.forgotForm.value.email)
        .subscribe({
          next: (response) => {
            this.loading = false;
            this.submitted = true;
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = error.error?.error || 'Une erreur est survenue. Veuillez réessayer.';
          }
        });
    }
  }
}
