import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TenantService } from '../../../core/services/tenant.service';
import { CompanyService, TenantUser, Role, TenantInvitation } from '../../../core/services/company.service';
import { UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="user-management-container">
      <div class="header">
        <h1>👥 Gestion des utilisateurs</h1>
        <button class="btn-primary" (click)="openInviteModal()">
          ➕ Inviter un utilisateur
        </button>
      </div>

      <!-- Popup succès invitation -->
      <div *ngIf="showSuccessPopup" class="popup-overlay" (click)="closeSuccessPopup()">
        <div class="popup-card" (click)="$event.stopPropagation()">
          <div class="popup-icon">✉️</div>
          <h2 class="popup-title">Invitation envoyée !</h2>
          <p class="popup-body">{{ successMessage }}</p>
          <button class="btn-primary popup-btn" (click)="closeSuccessPopup()">OK</button>
        </div>
      </div>

      <!-- Popup erreur -->
      <div *ngIf="showErrorPopup" class="popup-overlay" (click)="closeErrorPopup()">
        <div class="popup-card popup-card-error" (click)="$event.stopPropagation()">
          <div class="popup-icon">❌</div>
          <h2 class="popup-title">Erreur</h2>
          <p class="popup-body">{{ errorMessage }}</p>
          <button class="btn-danger popup-btn" (click)="closeErrorPopup()">Fermer</button>
        </div>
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

        <!-- Invitations List -->
        <div class="invitations-section">
          <div class="section-header">
            <h2>Invitations envoyées</h2>
            <button class="btn-secondary" (click)="loadInvitations()" [disabled]="invitationsLoading">
              {{ invitationsLoading ? 'Actualisation…' : 'Actualiser' }}
            </button>
          </div>

          <div *ngIf="invitationsLoading" class="loading-inline">Chargement des invitations...</div>

          <div *ngIf="!invitationsLoading && invitations.length === 0" class="no-users">
            <p>Aucune invitation envoyée</p>
          </div>

          <div *ngIf="!invitationsLoading && invitations.length > 0" class="users-table-container">
            <table class="users-table">
              <thead>
                <tr>
                  <th>Email invité</th>
                  <th>Rôle</th>
                  <th>Invité par</th>
                  <th>Date</th>
                  <th>Expiration</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let invitation of invitations">
                  <td>{{ invitation.email }}</td>
                  <td>{{ invitation.roleName || '-' }}</td>
                  <td>{{ invitation.inviterName || '-' }}</td>
                  <td>{{ invitation.createdAt | date:'short' }}</td>
                  <td>{{ invitation.expiresAt | date:'short' }}</td>
                  <td>
                    <span class="status-pill" [class]="'status-' + getInvitationDisplayStatus(invitation)">
                      {{ getInvitationDisplayStatusLabel(invitation) }}
                    </span>
                  </td>
                  <td>
                    <button
                      class="btn-delete"
                      (click)="cancelInvitation(invitation)"
                      [disabled]="invitation.status !== 'pending' || isInvitationExpired(invitation)">
                      Annuler
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>


      </div>

      <!-- Invite Modal (US-17) -->
      <div *ngIf="showInviteModal" class="modal-overlay" (click)="showInviteModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2>Inviter un utilisateur</h2>
          <p>Envoyez une invitation par e-mail et attribuez un rôle au membre.</p>

          <div class="invite-form">
            <label>
              <span>Prénom</span>
              <input
                type="text"
                [value]="inviteFirstName"
                (input)="inviteFirstName = $any($event.target).value"
                placeholder="ex: Nadia"
              />
            </label>

            <label>
              <span>Nom</span>
              <input
                type="text"
                [value]="inviteLastName"
                (input)="inviteLastName = $any($event.target).value"
                placeholder="ex: Youssef"
              />
            </label>

            <label>
              <span>Email</span>
              <input
                type="email"
                [value]="inviteEmail"
                (input)="inviteEmail = $any($event.target).value"
                placeholder="ex: user@entreprise.com"
              />
            </label>

            <label>
              <span>Rôle</span>
              <select [value]="inviteRoleId" (change)="inviteRoleId = $any($event.target).value">
                <option value="" disabled>Sélectionner un rôle</option>
                <option *ngFor="let role of availableRoles" [value]="role.id">
                  {{ role.name }}
                </option>
              </select>
            </label>
          </div>

          <div *ngIf="inviteMessage" class="invite-feedback" [class.error]="inviteMessageType === 'error'" [class.success]="inviteMessageType === 'success'">
            {{ inviteMessage }}

            <div class="invite-feedback-actions" *ngIf="inviteManualLink">
              <button class="btn-secondary" type="button" (click)="copyInvitationLink()">Copier le lien d'invitation</button>
            </div>
          </div>

          <div class="modal-actions">
            <button class="btn-secondary" (click)="showInviteModal = false" [disabled]="inviteLoading">Annuler</button>
            <button class="btn-primary" (click)="sendInvitation()" [disabled]="inviteLoading || !inviteFirstName || !inviteLastName || !inviteEmail || !inviteRoleId">
              {{ inviteLoading ? 'Envoi…' : 'Envoyer invitation' }}
            </button>
          </div>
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
    }

    .modal h2 {
      color: #667eea;
      margin-bottom: 1rem;
    }

    .popup-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      animation: fadeIn 0.2s ease;
    }

    .popup-card {
      background: #fff;
      border-radius: 20px;
      padding: 2.5rem 2rem;
      max-width: 420px;
      width: 90%;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0,0,0,0.18);
      animation: slideUp 0.25s ease;
    }

    .popup-card-error {
      border-top: 5px solid #dc3545;
    }

    .popup-icon {
      font-size: 3.5rem;
      margin-bottom: 0.8rem;
    }

    .popup-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 0.8rem;
    }

    .popup-body {
      color: #555;
      font-size: 1rem;
      line-height: 1.6;
      margin-bottom: 1.5rem;
    }

    .popup-btn {
      min-width: 120px;
      padding: 0.65rem 1.5rem;
      font-size: 1rem;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to   { opacity: 1; transform: translateY(0); }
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

    .invite-form {
      display: grid;
      gap: 0.9rem;
      margin-top: 1rem;
    }

    .invite-form label {
      display: grid;
      gap: 0.35rem;
      color: #1f1c19;
      font-weight: 600;
    }

    .invite-form input,
    .invite-form select {
      width: 100%;
      min-height: 44px;
      border: 2px solid #e6ddd1;
      border-radius: 10px;
      padding: 0.55rem 0.7rem;
      font: inherit;
      background: #fff;
    }

    .invite-form input:focus,
    .invite-form select:focus {
      outline: none;
      border-color: #547d4a;
      box-shadow: 0 0 0 3px rgba(84, 125, 74, 0.12);
    }

    .invite-feedback {
      margin-top: 0.8rem;
      border-radius: 10px;
      padding: 0.75rem 0.9rem;
      font-size: 0.92rem;
      line-height: 1.4;
    }

    .invite-feedback.error {
      background: #f8d7da;
      color: #721c24;
    }

    .invite-feedback.success {
      background: #d4edda;
      color: #155724;
    }

    .invite-feedback-actions {
      margin-top: 0.7rem;
      display: flex;
      justify-content: flex-end;
    }

    .invitations-section {
      margin-top: 1.5rem;
      background: white;
      border-radius: 12px;
      padding: 1rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.8rem;
    }

    .section-header h2 {
      margin: 0;
      font-size: 1.1rem;
      color: #333;
    }

    .loading-inline {
      color: #666;
      padding: 0.5rem 0;
    }

    .status-pill {
      display: inline-block;
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
      text-transform: capitalize;
    }

    .status-pending {
      background: #fff3cd;
      color: #856404;
    }

    .status-accepted {
      background: #d4edda;
      color: #155724;
    }

    .status-rejected,
    .status-cancelled {
      background: #f8d7da;
      color: #721c24;
    }

    .status-expired {
      background: #e2e3e5;
      color: #383d41;
    }
  `]
})
export class UserManagementComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  users: TenantUser[] = [];
  invitations: TenantInvitation[] = [];
  availableRoles: Role[] = [];
  loading = false;
  invitationsLoading = false;
  successMessage = '';
  errorMessage = '';
  showInviteModal = false;
  inviteFirstName = '';
  inviteLastName = '';
  inviteEmail = '';
  inviteRoleId = '';
  inviteLoading = false;
  inviteMessage = '';
  inviteMessageType: 'error' | 'success' = 'success';
  inviteManualLink = '';
  userToRemove: TenantUser | null = null;
  showSuccessPopup = false;
  showErrorPopup = false;

  constructor(
    private tenantService: TenantService,
    private companyService: CompanyService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.router.url.includes('/team/invite')) {
      this.openInviteModal();
    }

    this.tenantService.currentTenant$.subscribe((tenant: UserTenant | null) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadUsers();
        this.loadRoles();
        this.loadInvitations();
      }
    });
  }

  async loadUsers(): Promise<void> {
    if (!this.currentTenant) return;

    this.loading = true;
    this.errorMessage = '';
    
    try {
      this.users = await firstValueFrom(this.companyService.getTenantUsers(this.currentTenant.tenantId));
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
      this.availableRoles = await firstValueFrom(this.companyService.getRoles());
      this.ensureInviteRoleSelection();
    } catch (error: any) {
      console.error('Error loading roles:', error);
      this.availableRoles = [];
    }
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  openInviteModal(): void {
    if (!this.currentTenant) {
      this.errorMessage = 'Veuillez sélectionner une entreprise avant d\'envoyer une invitation.';
      return;
    }

    this.showInviteModal = true;
    this.inviteFirstName = '';
    this.inviteLastName = '';
    this.inviteEmail = '';
    this.inviteMessage = '';
    this.inviteManualLink = '';
    this.ensureInviteRoleSelection();

    if (!this.availableRoles.length) {
      this.loadRoles();
    }
  }

  async sendInvitation(): Promise<void> {
    const email = this.inviteEmail.trim();
    const firstName = this.inviteFirstName.trim();
    const lastName = this.inviteLastName.trim();

    if (!this.currentTenant) {
      this.inviteMessageType = 'error';
      this.inviteMessage = 'Aucune entreprise sélectionnée.';
      return;
    }

    if (!email) {
      this.inviteMessageType = 'error';
      this.inviteMessage = 'Veuillez renseigner un e-mail.';
      return;
    }

    if (!firstName || !lastName) {
      this.inviteMessageType = 'error';
      this.inviteMessage = 'Veuillez renseigner le prénom et le nom.';
      return;
    }

    if (!this.isValidEmail(email)) {
      this.inviteMessageType = 'error';
      this.inviteMessage = 'Format d\'e-mail invalide.';
      return;
    }

    if (!this.inviteRoleId) {
      this.inviteMessageType = 'error';
      this.inviteMessage = 'Veuillez sélectionner un rôle.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.inviteMessage = '';
    this.inviteManualLink = '';
    this.inviteLoading = true;

    try {
      const response = await firstValueFrom(
        this.companyService.createInvitation(
          email,
          firstName,
          lastName,
          this.currentTenant.tenantId,
          this.inviteRoleId
        )
      );

      this.showInviteModal = false;
      this.successMessage = `Un email avec les identifiants de connexion a été envoyé à ${email}.`;
      this.inviteMessageType = 'success';
      this.inviteMessage = '';
      this.showSuccessPopup = true;
      await this.loadInvitations();
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'envoi de l\'invitation';
      this.inviteMessageType = 'error';
      this.inviteMessage = this.errorMessage;
      this.showErrorPopup = true;
      console.error(error);
    } finally {
      this.inviteLoading = false;
    }
  }

  closeSuccessPopup(): void {
    this.showSuccessPopup = false;
    this.successMessage = '';
  }

  closeErrorPopup(): void {
    this.showErrorPopup = false;
    this.errorMessage = '';
  }

  async loadInvitations(): Promise<void> {
    if (!this.currentTenant) return;

    this.invitationsLoading = true;
    try {
      this.invitations = await firstValueFrom(this.companyService.getTenantInvitations(this.currentTenant.tenantId));
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors du chargement des invitations';
      this.invitations = [];
    } finally {
      this.invitationsLoading = false;
    }
  }

  async cancelInvitation(invitation: TenantInvitation): Promise<void> {
    if (!this.currentTenant || invitation.status !== 'pending' || this.isInvitationExpired(invitation)) {
      return;
    }

    try {
      await firstValueFrom(this.companyService.cancelInvitation(invitation.id));
      this.successMessage = `Invitation annulée pour ${invitation.email}`;
      await this.loadInvitations();
      setTimeout(() => this.successMessage = '', 4000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'annulation de l\'invitation';
    }
  }

  isInvitationExpired(invitation: TenantInvitation): boolean {
    if (!invitation.expiresAt) {
      return false;
    }
    return new Date(invitation.expiresAt).getTime() < Date.now();
  }

  getInvitationDisplayStatus(invitation: TenantInvitation): 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'expired' {
    if (invitation.status === 'pending' && this.isInvitationExpired(invitation)) {
      return 'expired';
    }
    return invitation.status as 'pending' | 'accepted' | 'rejected' | 'cancelled';
  }

  getInvitationDisplayStatusLabel(invitation: TenantInvitation): string {
    const status = this.getInvitationDisplayStatus(invitation);
    switch (status) {
      case 'accepted':
        return 'acceptée';
      case 'rejected':
        return 'rejetée';
      case 'cancelled':
        return 'annulée';
      case 'expired':
        return 'expirée';
      default:
        return 'en attente';
    }
  }

  async changeUserRole(user: TenantUser, event: Event): Promise<void> {
    const select = event.target as HTMLSelectElement;
    const newRoleId = select.value;

    if (newRoleId === user.roleId || !this.currentTenant) return;

    this.errorMessage = '';
    this.successMessage = '';

    try {
      await firstValueFrom(this.companyService.updateUserRole(
        user.userId,
        this.currentTenant.tenantId,
        newRoleId
      ));
      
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
      await firstValueFrom(this.companyService.removeUserFromTenant(
        userId,
        this.currentTenant.tenantId
      ));
      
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

  private ensureInviteRoleSelection(): void {
    if (!this.inviteRoleId || !this.availableRoles.some((role) => role.id === this.inviteRoleId)) {
      this.inviteRoleId = this.availableRoles[0]?.id || '';
    }
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  async copyInvitationLink(): Promise<void> {
    if (!this.inviteManualLink) {
      return;
    }

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(this.inviteManualLink);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = this.inviteManualLink;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      this.inviteMessageType = 'success';
      this.inviteMessage = 'Lien d\'invitation copié dans le presse-papiers.';
    } catch {
      this.inviteMessageType = 'error';
      this.inviteMessage = 'Copie impossible. Veuillez copier le lien affiché manuellement.';
    }
  }
}
