import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="edit-profile-container">
      <div class="header">
        <h1>Modifier mon profil</h1>
      </div>

      <div class="profile-content">
        <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
          <!-- Avatar Section -->
          <div class="avatar-section">
            <div class="avatar-wrapper">
              <div class="avatar-large">
                <img *ngIf="photoPreview" [src]="photoPreview" alt="Photo de profil" class="avatar-photo" />
                <span *ngIf="!photoPreview">{{ userInitials }}</span>
              </div>
              <button type="button" class="avatar-upload-btn" (click)="photoInput.click()" title="Changer la photo">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </button>
              <input #photoInput type="file" accept="image/*" style="display:none" (change)="onPhotoSelected($event)" />
            </div>
            <div class="avatar-info">
              <h3>{{ currentUser?.firstName }} {{ currentUser?.lastName }}</h3>
              <p class="email">{{ currentUser?.email }}</p>
              <p class="photo-hint">Cliquez sur l'icône appareil photo pour changer votre photo</p>
            </div>
          </div>

          <!-- Personal Information -->
          <div class="form-section">
            <h2>Informations personnelles</h2>
            
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">Prénom *</label>
                <input
                  id="firstName"
                  type="text"
                  formControlName="firstName"
                  placeholder="Votre prénom"
                  [class.error]="profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched"
                />
                <small *ngIf="profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched" class="error-text">
                  Le prénom est requis
                </small>
              </div>

              <div class="form-group">
                <label for="lastName">Nom *</label>
                <input
                  id="lastName"
                  type="text"
                  formControlName="lastName"
                  placeholder="Votre nom"
                  [class.error]="profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched"
                />
                <small *ngIf="profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched" class="error-text">
                  Le nom est requis
                </small>
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="votre.email@exemple.com"
                [class.error]="profileForm.get('email')?.invalid && profileForm.get('email')?.touched"
              />
              <small *ngIf="profileForm.get('email')?.invalid && profileForm.get('email')?.touched" class="error-text">
                Email valide requis
              </small>
            </div>

            <div class="form-group">
              <label for="phone">Téléphone</label>
              <input
                id="phone"
                type="tel"
                formControlName="phone"
                placeholder="+33 6 12 34 56 78"
              />
            </div>
          </div>

          <!-- Messages -->
          <div *ngIf="successMessage" class="alert alert-success">
            {{ successMessage }}
          </div>
          <div *ngIf="errorMessage" class="alert alert-error">
            {{ errorMessage }}
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="profileForm.invalid || saving">
              <span *ngIf="!saving">Enregistrer les modifications</span>
              <span *ngIf="saving">Enregistrement...</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .edit-profile-container {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 2rem;
    }

    h1 {
      color: #333;
      margin: 0;
    }

    .profile-content {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      padding: 2rem;
    }

    .avatar-section {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding-bottom: 2rem;
      border-bottom: 2px solid #e0e0e0;
      margin-bottom: 2rem;
    }

    .avatar-wrapper {
      position: relative;
      flex-shrink: 0;
    }

    .avatar-large {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 2.5rem;
      overflow: hidden;
    }

    .avatar-photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-upload-btn {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: #667eea;
      color: white;
      border: 2px solid white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: background 0.2s;
    }

    .avatar-upload-btn:hover {
      background: #764ba2;
    }

    .avatar-info h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.5rem;
    }

    .email {
      color: #666;
      margin: 0 0 0.25rem 0;
    }

    .photo-hint {
      color: #999;
      font-size: 0.8rem;
      margin: 0;
    }

    .form-section {
      margin-bottom: 2rem;
    }

    .form-section h2 {
      color: #667eea;
      font-size: 1.25rem;
      margin-bottom: 1.5rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #f0f4ff;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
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
      gap: 1rem;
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

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }

      .avatar-section {
        flex-direction: column;
        text-align: center;
      }
    }
  `]
})
export class EditProfileComponent implements OnInit {
  profileForm: FormGroup;
  currentUser: any = null;
  userInitials = '';
  saving = false;
  successMessage = '';
  errorMessage = '';
  photoPreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['']
    });
  }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      this.photoPreview = base64;
      localStorage.setItem('userPhoto', base64);
    };
    reader.readAsDataURL(file);
  }

  loadUserProfile(): void {
    // Get user from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.currentUser = user;
    
    this.userInitials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
    this.photoPreview = localStorage.getItem('userPhoto');
    
    // Populate form
    this.profileForm.patchValue({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || ''
    });
  }

  async saveProfile(): Promise<void> {
    if (this.profileForm.invalid) return;

    this.saving = true;
    this.clearMessages();

    try {
      const userId = this.currentUser?.id;
      if (!userId) {
        throw new Error('User ID not found');
      }

      // TODO: Implement API call to update user profile
      // await this.authService.updateProfile(userId, this.profileForm.value).toPromise();
      
      // Update localStorage
      const updatedUser = { ...this.currentUser, ...this.profileForm.value };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      this.currentUser = updatedUser;
      this.userInitials = `${updatedUser.firstName?.[0] || ''}${updatedUser.lastName?.[0] || ''}`.toUpperCase();

      this.successMessage = 'Profil mis à jour avec succès!';
      setTimeout(() => this.clearMessages(), 3000);
      
      // Reload page to update header
      setTimeout(() => window.location.reload(), 1500);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de la mise à jour du profil';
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
