import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="change-password-container">
      <div class="header">
        <h1>🔐 Modifier mon mot de passe</h1>
      </div>

      <div class="password-content">
        <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
          <!-- Security Info -->
          <div class="info-box">
            <span class="info-icon">🛡️</span>
            <div>
              <strong>Sécurité de votre compte</strong>
              <p>Un mot de passe fort doit contenir au moins 8 caractères avec des lettres majuscules, minuscules et des chiffres.</p>
            </div>
          </div>

          <!-- Current Password -->
          <div class="form-group">
            <label for="currentPassword">Mot de passe actuel *</label>
            <input
              id="currentPassword"
              type="password"
              formControlName="currentPassword"
              placeholder="Votre mot de passe actuel"
              [class.error]="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched"
            />
            <small *ngIf="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched" class="error-text">
              Le mot de passe actuel est requis
            </small>
          </div>

          <!-- New Password -->
          <div class="form-group">
            <label for="newPassword">Nouveau mot de passe *</label>
            <input
              id="newPassword"
              type="password"
              formControlName="newPassword"
              placeholder="Votre nouveau mot de passe"
              [class.error]="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched"
            />
            <small *ngIf="passwordForm.get('newPassword')?.hasError('required') && passwordForm.get('newPassword')?.touched" class="error-text">
              Le nouveau mot de passe est requis
            </small>
            <small *ngIf="passwordForm.get('newPassword')?.hasError('minlength') && passwordForm.get('newPassword')?.touched" class="error-text">
              Le mot de passe doit contenir au moins 8 caractères
            </small>
          </div>

          <!-- Confirm New Password -->
          <div class="form-group">
            <label for="confirmPassword">Confirmer le nouveau mot de passe *</label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              placeholder="Confirmez votre nouveau mot de passe"
              [class.error]="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched"
            />
            <small *ngIf="passwordForm.get('confirmPassword')?.hasError('required') && passwordForm.get('confirmPassword')?.touched" class="error-text">
              La confirmation est requise
            </small>
            <small *ngIf="passwordForm.hasError('passwordMismatch') && passwordForm.get('confirmPassword')?.touched" class="error-text">
              Les mots de passe ne correspondent pas
            </small>
          </div>

          <!-- Password Strength Indicator -->
          <div *ngIf="passwordForm.get('newPassword')?.value" class="password-strength">
            <div class="strength-label">Force du mot de passe:</div>
            <div class="strength-bar">
              <div 
                class="strength-fill" 
                [class.weak]="passwordStrength === 'weak'"
                [class.medium]="passwordStrength === 'medium'"
                [class.strong]="passwordStrength === 'strong'"
                [style.width.%]="passwordStrengthPercent">
              </div>
            </div>
            <div class="strength-text" [class]="passwordStrength">
              {{ passwordStrengthText }}
            </div>
          </div>

          <!-- Messages -->
          <div *ngIf="successMessage" class="alert alert-success">
            ✅ {{ successMessage }}
          </div>
          <div *ngIf="errorMessage" class="alert alert-error">
            ❌ {{ errorMessage }}
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="passwordForm.invalid || saving">
              <span *ngIf="!saving">🔒 Changer le mot de passe</span>
              <span *ngIf="saving">⏳ Modification en cours...</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .change-password-container {
      padding: 2rem;
      max-width: 700px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 2rem;
    }

    h1 {
      color: #333;
      margin: 0;
    }

    .password-content {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      padding: 2rem;
    }

    .info-box {
      background: #e3f2fd;
      border-left: 4px solid #2196f3;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 2rem;
      display: flex;
      gap: 1rem;
      align-items: start;
    }

    .info-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
    }

    .info-box strong {
      display: block;
      color: #1565c0;
      margin-bottom: 0.5rem;
    }

    .info-box p {
      margin: 0;
      color: #0d47a1;
      font-size: 0.9rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
      font-size: 0.9rem;
    }

    input {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
      box-sizing: border-box;
    }

    input:focus {
      outline: none;
      border-color: #667eea;
    }

    input.error {
      border-color: #dc3545;
    }

    .error-text {
      color: #dc3545;
      font-size: 0.85rem;
      margin-top: 0.25rem;
      display: block;
    }

    .password-strength {
      margin: 1.5rem 0;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .strength-label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #333;
      font-size: 0.9rem;
    }

    .strength-bar {
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }

    .strength-fill {
      height: 100%;
      transition: width 0.3s, background-color 0.3s;
      border-radius: 4px;
    }

    .strength-fill.weak {
      background: #dc3545;
    }

    .strength-fill.medium {
      background: #ffc107;
    }

    .strength-fill.strong {
      background: #28a745;
    }

    .strength-text {
      font-weight: 600;
      font-size: 0.85rem;
    }

    .strength-text.weak {
      color: #dc3545;
    }

    .strength-text.medium {
      color: #ffc107;
    }

    .strength-text.strong {
      color: #28a745;
    }

    .alert {
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
    }

    .alert-success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .alert-error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      padding-top: 1rem;
      border-top: 2px solid #e0e0e0;
    }

    .btn-primary {
      padding: 0.875rem 2rem;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, opacity 0.2s;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      font-size: 1rem;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `]
})
export class ChangePasswordComponent {
  passwordForm: FormGroup;
  saving = false;
  successMessage = '';
  errorMessage = '';
  passwordStrength: 'weak' | 'medium' | 'strong' = 'weak';
  passwordStrengthPercent = 0;
  passwordStrengthText = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    // Watch password changes for strength indicator
    this.passwordForm.get('newPassword')?.valueChanges.subscribe(password => {
      this.calculatePasswordStrength(password);
    });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (!newPassword || !confirmPassword) {
      return null;
    }

    return newPassword.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  calculatePasswordStrength(password: string): void {
    if (!password) {
      this.passwordStrength = 'weak';
      this.passwordStrengthPercent = 0;
      this.passwordStrengthText = '';
      return;
    }

    let strength = 0;
    
    // Length
    if (password.length >= 8) strength += 25;
    if (password.length >= 12) strength += 25;
    
    // Contains lowercase
    if (/[a-z]/.test(password)) strength += 15;
    
    // Contains uppercase
    if (/[A-Z]/.test(password)) strength += 15;
    
    // Contains numbers
    if (/[0-9]/.test(password)) strength += 10;
    
    // Contains special characters
    if (/[^a-zA-Z0-9]/.test(password)) strength += 10;

    this.passwordStrengthPercent = Math.min(strength, 100);

    if (strength < 40) {
      this.passwordStrength = 'weak';
      this.passwordStrengthText = 'Faible';
    } else if (strength < 70) {
      this.passwordStrength = 'medium';
      this.passwordStrengthText = 'Moyen';
    } else {
      this.passwordStrength = 'strong';
      this.passwordStrengthText = 'Fort';
    }
  }

  async changePassword(): Promise<void> {
    if (this.passwordForm.invalid) return;

    this.saving = true;
    this.clearMessages();

    try {
      const { currentPassword, newPassword } = this.passwordForm.value;
      
      // Call the change password API
      await this.authService.changePassword(currentPassword, newPassword).toPromise();

      this.successMessage = 'Mot de passe modifié avec succès! Vous allez être redirigé...';
      this.passwordForm.reset();
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        this.authService.logout();
      }, 2000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors du changement de mot de passe';
      console.error(error);
    } finally {
      this.saving = false;
    }
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
