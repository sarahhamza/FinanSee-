import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantService } from '../../../core/services/tenant.service';
import { UserTenant } from '../../../core/models/tenant.models';

interface CustomRole {
  id: string;
  name: string;
  description: string;
  permissions: any;
  isCustom: boolean;
  userCount?: number;
}

@Component({
  selector: 'app-custom-roles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="roles-container">
      <div class="header">
        <h1>🛡️ Gestion des rôles</h1>
        <button class="btn-primary" (click)="showCreateModal = true" disabled>
          ➕ Créer un rôle personnalisé
        </button>
      </div>

      <div *ngIf="!currentTenant" class="no-tenant">
        <p>📊 Veuillez sélectionner une entreprise</p>
      </div>

      <div *ngIf="currentTenant" class="roles-content">
        <p class="description">
          Gérez les rôles et permissions de votre entreprise. Les rôles par défaut ne peuvent pas être modifiés.
        </p>

        <!-- Default Roles -->
        <div class="roles-section">
          <h2>📋 Rôles par défaut</h2>
          <div class="roles-grid">
            <div class="role-card default" *ngFor="let role of defaultRoles">
              <div class="role-header">
                <div class="role-icon">{{ role.icon }}</div>
                <div class="role-info">
                  <h3>{{ role.name }}</h3>
                  <p class="role-description">{{ role.description }}</p>
                </div>
              </div>
              <div class="role-stats">
                <span class="stat">
                  <span class="stat-icon">👥</span>
                  {{ role.userCount || 0 }} utilisateur(s)
                </span>
              </div>
              <div class="role-footer">
                <span class="badge default">Rôle par défaut</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Custom Roles -->
        <div class="roles-section">
          <h2>⚙️ Rôles personnalisés</h2>
          <div *ngIf="customRoles.length === 0" class="empty-state">
            <p>🎨 Aucun rôle personnalisé créé.</p>
            <p>Les rôles personnalisés vous permettent de créer des permissions adaptées à vos besoins.</p>
            <p class="coming-soon">🚧 <strong>Fonctionnalité à venir</strong> - La création de rôles personnalisés sera disponible prochainement.</p>
          </div>

          <div *ngIf="customRoles.length > 0" class="roles-grid">
            <div class="role-card custom" *ngFor="let role of customRoles">
              <div class="role-header">
                <div class="role-icon">⚙️</div>
                <div class="role-info">
                  <h3>{{ role.name }}</h3>
                  <p class="role-description">{{ role.description }}</p>
                </div>
              </div>
              <div class="role-stats">
                <span class="stat">
                  <span class="stat-icon">👥</span>
                  {{ role.userCount || 0 }} utilisateur(s)
                </span>
              </div>
              <div class="role-footer">
                <span class="badge custom">Rôle personnalisé</span>
                <div class="role-actions">
                  <button class="btn-icon" title="Modifier" disabled>✏️</button>
                  <button class="btn-icon" title="Supprimer" disabled>🗑️</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Info Box -->
        <div class="info-box">
          <h3>ℹ️ À propos des rôles</h3>
          <div class="info-grid">
            <div class="info-item">
              <strong>Business Owner:</strong> Accès complet à toutes les fonctionnalités
            </div>
            <div class="info-item">
              <strong>Business Admin:</strong> Gestion de l'équipe et des paramètres
            </div>
            <div class="info-item">
              <strong>Accountant:</strong> Gestion financière et facturation
            </div>
            <div class="info-item">
              <strong>Team Member:</strong> Accès de base aux tâches et données
            </div>
          </div>
        </div>

        <!-- Messages -->
        <div *ngIf="successMessage" class="alert alert-success">
          ✅ {{ successMessage }}
        </div>
        <div *ngIf="errorMessage" class="alert alert-error">
          ❌ {{ errorMessage }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .roles-container {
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

    .description {
      color: #666;
      margin-bottom: 2rem;
      font-size: 1.1rem;
    }

    .no-tenant {
      background: #f0f4ff;
      padding: 2rem;
      border-radius: 12px;
      text-align: center;
      color: #667eea;
    }

    .roles-section {
      margin-bottom: 3rem;
    }

    .roles-section h2 {
      color: #667eea;
      margin-bottom: 1.5rem;
      font-size: 1.3rem;
    }

    .roles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .role-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
      border: 2px solid #e0e0e0;
    }

    .role-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 16px rgba(102, 126, 234, 0.2);
    }

    .role-card.default {
      border-color: #667eea;
    }

    .role-card.custom {
      border-color: #10b981;
    }

    .role-header {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .role-icon {
      font-size: 2.5rem;
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #f0f4ff 0%, #e0f2ff 100%);
      border-radius: 12px;
    }

    .role-info {
      flex: 1;
    }

    .role-info h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.2rem;
    }

    .role-description {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
      line-height: 1.4;
    }

    .role-stats {
      margin: 1rem 0;
      padding: 0.75rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .stat {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: #555;
      font-size: 0.95rem;
    }

    .stat-icon {
      font-size: 1.2rem;
    }

    .role-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #e0e0e0;
    }

    .badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .badge.default {
      background: #e0f2ff;
      color: #0369a1;
    }

    .badge.custom {
      background: #d1fae5;
      color: #065f46;
    }

    .role-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-icon {
      padding: 0.5rem;
      background: none;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
      cursor: pointer;
      font-size: 1rem;
      transition: all 0.2s;
    }

    .btn-icon:hover:not(:disabled) {
      background: #f8f9fa;
      border-color: #667eea;
    }

    .btn-icon:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .btn-primary {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      background: #f8f9fa;
      border-radius: 12px;
      border: 2px dashed #e0e0e0;
    }

    .empty-state p {
      color: #666;
      margin: 0.5rem 0;
      font-size: 1rem;
    }

    .coming-soon {
      margin-top: 1.5rem;
      padding: 1rem;
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      border-radius: 8px;
      color: #856404;
    }

    .info-box {
      background: linear-gradient(135deg, #e0f2ff 0%, #f0f4ff 100%);
      padding: 2rem;
      border-radius: 12px;
      border-left: 4px solid #667eea;
      margin-top: 2rem;
    }

    .info-box h3 {
      color: #667eea;
      margin: 0 0 1rem 0;
      font-size: 1.2rem;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }

    .info-item {
      background: white;
      padding: 1rem;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    .info-item strong {
      color: #667eea;
      display: block;
      margin-bottom: 0.25rem;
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
  `]
})
export class CustomRolesComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  showCreateModal = false;
  successMessage = '';
  errorMessage = '';

  defaultRoles = [
    {
      id: '1',
      name: 'Business Owner',
      description: 'Propriétaire de l\'entreprise avec accès complet à toutes les fonctionnalités',
      icon: '👑',
      userCount: 0,
      isCustom: false
    },
    {
      id: '2',
      name: 'Business Admin',
      description: 'Administrateur avec gestion de l\'équipe et paramètres de l\'entreprise',
      icon: '⚙️',
      userCount: 0,
      isCustom: false
    },
    {
      id: '3',
      name: 'Accountant',
      description: 'Comptable avec gestion financière complète et facturation',
      icon: '💰',
      userCount: 0,
      isCustom: false
    },
    {
      id: '4',
      name: 'Team Member',
      description: 'Membre de l\'équipe avec accès de base aux tâches et données',
      icon: '👤',
      userCount: 0,
      isCustom: false
    }
  ];

  customRoles: CustomRole[] = [];

  constructor(
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant: UserTenant | null) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadRoles();
      }
    });
  }

  async loadRoles(): Promise<void> {
    // TODO: Load actual role usage from backend
    // For now, showing default roles only
    this.customRoles = [];
  }
}
