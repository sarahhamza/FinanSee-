import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TenantService } from '../../../core/services/tenant.service';
import { CompanyService, TenantUser, Role } from '../../../core/services/company.service';
import { InvitationService } from '../../../core/services/invitation.service';
import { UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="user-management-container">
      <div class="header">
        <h1>👥 Gestion des utilisateurs</h1>
        <button class="btn-primary" (click)="showInviteModal = true">
          ➕ Inviter un utilisateur
        </button>
      </div>

      <div *ngIf="!currentTenant" class="no-tenant">
        <p>📊 Veuillez sélectionner une entreprise</p>
      </div>

      <div *ngIf="currentTenant" class="users-content">
        <!-- Users Table (US-19) -->
        <div class="users-table-container">
          <table class="users-table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Date d'arrivée</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users">
                <td>
                  <div class="user-info">
                    <div class="user-avatar">{{ getInitials(user.firstName, user.lastName) }}</div>
                    <div>
                      <strong>{{ user.firstName }} {{ user.lastName }}</strong>
                    </div>
                  </div>
                </td>
                <td>{{ user.email }}</td>
                <td>
                  <!-- US-20: Change Role -->
                  <select 
                    [value]="user.roleId" 
                    (change)="changeUserRole(user, $event)"
                    [disabled]="user.roleName === 'Business Owner'"
                    class="role-select">
                    <option *ngFor="let role of availableRoles" [value]="role.id">
                      {{ role.name }}
                    </option>
                  </select>
                </td>
                <td>{{ user.joinedAt | date:'short' }}</td>
                <td>
                  <!-- US-21: Remove User -->
                  <button 
                    class="btn-delete"
                    (click)="confirmRemoveUser(user)"
                    [disabled]="user.roleName === 'Business Owner'"
                    title="Retirer l'utilisateur">
                    🗑️
                  </button>
                </td>
              </tr>
            </tbody>
          </table>

          <div *ngIf="users.length === 0" class="no-users">
            <p>Aucun utilisateur dans cette entreprise</p>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="loading" class="loading">
          <div class="spinner"></div>
          <p>Chargement des utilisateurs...</p>
        </div>

        <!-- Messages -->
        <div *ngIf="successMessage" class="alert alert-success">
          ✅ {{ successMessage }}
        </div>
        <div *ngIf="errorMessage" class="alert alert-error">
          ❌ {{ errorMessage }}
        </div>
      </div>

      <!-- Invite Modal (US-17) -->
      <div *ngIf="showInviteModal" class="modal-overlay" (click)="closeInviteModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>➕ Inviter un nouveau membre</h2>
            <button class="close-btn" (click)="closeInviteModal()">✕</button>
          </div>

          <form [formGroup]="inviteForm" (ngSubmit)="inviteMember()">
            <div class="form-group">
              <label>Prénom *</label>
              <input type="text" formControlName="firstName" placeholder="Jean" />
              <small class="error" *ngIf="inviteForm.get('firstName')?.touched && inviteForm.get('firstName')?.hasError('required')">
                Le prénom est requis
              </small>
            </div>

            <div class="form-group">
              <label>Nom *</label>
              <input type="text" formControlName="lastName" placeholder="Dupont" />
              <small class="error" *ngIf="inviteForm.get('lastName')?.touched && inviteForm.get('lastName')?.hasError('required')">
                Le nom est requis
              </small>
            </div>

            <div class="form-group">
              <label>Email *</label>
              <input type="email" formControlName="email" placeholder="jean.dupont@exemple.com" />
              <small class="error" *ngIf="inviteForm.get('email')?.touched && inviteForm.get('email')?.hasError('required')">
                L'email est requis
              </small>
              <small class="error" *ngIf="inviteForm.get('email')?.touched && inviteForm.get('email')?.hasError('email')">
                Format d'email invalide
              </small>
            </div>

            <div class="form-group">
              <label>Rôle *</label>
              <select formControlName="roleId">
                <option value="">Sélectionnez un rôle</option>
                <option *ngFor="let role of availableRoles" [value]="role.id">
                  {{ role.name }}
                </option>
              </select>
              <small class="error" *ngIf="inviteForm.get('roleId')?.touched && inviteForm.get('roleId')?.hasError('required')">
                Le rôle est requis
              </small>
            </div>

            <div class="info-box">
              <p>ℹ️ <strong>Un compte sera créé automatiquement</strong> avec un mot de passe temporaire.</p>
              <p>Les identifiants de connexion seront envoyés par email à <strong>{{ inviteForm.get('email')?.value || '[email]' }}</strong>.</p>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="closeInviteModal()" [disabled]="inviting">
                Annuler
              </button>
              <button type="submit" class="btn-primary" [disabled]="inviteForm.invalid || inviting">
                {{ inviting ? 'Envoi en cours...' : '📧 Envoyer l\'invitation' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Confirm Remove Modal -->
      <div *ngIf="userToRemove" class="modal-overlay" (click)="cancelRemove()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2>⚠️ Confirmer la suppression</h2>
          <p>Êtes-vous sûr de vouloir retirer <strong>{{ userToRemove.firstName }} {{ userToRemove.lastName }}</strong> de l'entreprise ?</p>
          <p class="warning">Cette action est irréversible.</p>
          <div class="modal-actions">
            <button class="btn-danger" (click)="removeUser()">Oui, retirer</button>
            <button class="btn-secondary" (click)="cancelRemove()">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .user-management-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    h1 {
      color: #333;
      margin: 0;
    }

    .no-tenant {
      background: #f0f4ff;
      padding: 2rem;
      border-radius: 12px;
      text-align: center;
      color: #667eea;
    }

    .users-table-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .users-table {
      width: 100%;
      border-collapse: collapse;
    }

    .users-table thead {
      background: #f8f9fa;
    }

    .users-table th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 2px solid #e0e0e0;
    }

    .users-table td {
      padding: 1rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .users-table tbody tr:hover {
      background: #f8f9fa;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .role-select {
      padding: 0.5rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 0.9rem;
      cursor: pointer;
      transition: border-color 0.3s;
    }

    .role-select:focus {
      outline: none;
      border-color: #667eea;
    }

    .role-select:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary, .btn-secondary, .btn-danger, .btn-delete {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .btn-delete {
      padding: 0.5rem 1rem;
      background: #fff;
      border: 2px solid #dc3545;
      color: #dc3545;
    }

    .btn-delete:hover:not(:disabled) {
      background: #dc3545;
      color: white;
    }

    .btn-delete:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .btn-primary:hover, .btn-danger:hover {
      transform: translateY(-2px);
    }

    .no-users {
      padding: 3rem;
      text-align: center;
      color: #999;
    }

    .loading {
      padding: 3rem;
      text-align: center;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .alert {
      padding: 1rem;
      border-radius: 8px;
      margin-top: 1rem;
    }

    .alert-success {
      background: #d4edda;
      color: #155724;
    }

    .alert-error {
      background: #f8d7da;
      color: #721c24;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .modal-header h2 {
      color: #667eea;
      margin: 0;
      font-size: 1.5rem;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #999;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      transition: all 0.2s;
    }

    .close-btn:hover {
      background: #f0f0f0;
      color: #333;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      color: #333;
      font-weight: 500;
    }

    .form-group input,
    .form-group select {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #667eea;
    }

    .form-group input.ng-touched.ng-invalid,
    .form-group select.ng-touched.ng-invalid {
      border-color: #dc3545;
    }

    .error {
      display: block;
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .info-box {
      background: linear-gradient(135deg, #e0f2ff 0%, #f0f4ff 100%);
      padding: 1rem;
      border-radius: 8px;
      margin: 1.5rem 0;
      border-left: 4px solid #667eea;
    }

    .info-box p {
      margin: 0.5rem 0;
      color: #333;
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .info-box strong {
      color: #667eea;
    }

    .modal h2 {
      color: #667eea;
      margin-bottom: 1rem;
    }

    .warning {
      color: #dc3545;
      font-weight: 600;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1.5rem;
      justify-content: flex-end;
    }
  `]
})
export class UserManagementComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  users: TenantUser[] = [];
  availableRoles: Role[] = [];
  loading = false;
  inviting = false;
  successMessage = '';
  errorMessage = '';
  showInviteModal = false;
  userToRemove: TenantUser | null = null;
  inviteForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private tenantService: TenantService,
    private companyService: CompanyService,
    private invitationService: InvitationService
  ) {
    this.inviteForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      roleId: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant: UserTenant | null) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadUsers();
        this.loadRoles();
      }
    });
  }

  async loadUsers(): Promise<void> {
    if (!this.currentTenant) return;

    this.loading = true;
    this.errorMessage = '';
    
    try {
      this.users = await this.companyService.getTenantUsers(
        this.currentTenant.tenantId
      ).toPromise() || [];
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors du chargement des utilisateurs';
      console.error(error);
      this.users = [];
    } finally {
      this.loading = false;
    }
  }

  async loadRoles(): Promise<void> {
    try {
      this.availableRoles = await this.companyService.getRoles().toPromise() || [];
    } catch (error: any) {
      console.error('Error loading roles:', error);
      this.availableRoles = [];
    }
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  async changeUserRole(user: TenantUser, event: Event): Promise<void> {
    const select = event.target as HTMLSelectElement;
    const newRoleId = select.value;

    if (newRoleId === user.roleId || !this.currentTenant) return;

    this.errorMessage = '';
    this.successMessage = '';

    try {
      await this.companyService.updateUserRole(
        this.currentTenant.tenantId,
        user.userId,
        newRoleId
      ).toPromise();
      
      this.successMessage = `Rôle de ${user.firstName} ${user.lastName} modifié avec succès`;
      setTimeout(() => this.successMessage = '', 3000);
      await this.loadUsers(); // Reload users
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors du changement de rôle';
      select.value = user.roleId; // Revert select
      console.error(error);
    }
  }

  confirmRemoveUser(user: TenantUser): void {
    this.userToRemove = user;
  }

  cancelRemove(): void {
    this.userToRemove = null;
  }

  async removeUser(): Promise<void> {
    if (!this.userToRemove || !this.currentTenant) return;

    this.errorMessage = '';
    this.successMessage = '';

    const userName = `${this.userToRemove.firstName} ${this.userToRemove.lastName}`;
    const userId = this.userToRemove.userId;

    try {
      await this.companyService.removeUserFromTenant(
        this.currentTenant.tenantId,
        userId
      ).toPromise();
      
      this.successMessage = `${userName} a été retiré(e) de l'entreprise`;
      setTimeout(() => this.successMessage = '', 3000);
      this.userToRemove = null;
      await this.loadUsers(); // Reload users
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de la suppression de l\'utilisateur';
      console.error(error);
      this.userToRemove = null;
    }
  }

  closeInviteModal(): void {
    this.showInviteModal = false;
    this.inviteForm.reset();
    this.errorMessage = '';
  }

  async inviteMember(): Promise<void> {
    if (this.inviteForm.invalid || !this.currentTenant) return;

    this.inviting = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const result = await this.invitationService.inviteMember({
        email: this.inviteForm.value.email,
        firstName: this.inviteForm.value.firstName,
        lastName: this.inviteForm.value.lastName,
        tenantId: this.currentTenant.tenantId,
        roleId: this.inviteForm.value.roleId,
      }).toPromise();

      this.successMessage = `✅ ${result?.firstName} ${result?.lastName} a été invité(e) avec succès! Les identifiants ont été envoyés par email.`;
      this.closeInviteModal();
      setTimeout(() => this.successMessage = '', 5000);
      await this.loadUsers(); // Reload users to show the new member
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'invitation du membre';
      console.error(error);
    } finally {
      this.inviting = false;
    }
  }
}
