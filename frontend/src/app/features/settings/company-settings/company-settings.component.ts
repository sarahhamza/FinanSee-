import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TenantService } from '../../../core/services/tenant.service';
import { CompanyService, TenantProfile } from '../../../core/services/company.service';
import { UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-company-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="settings-container">
      <h1>Paramètres de l'entreprise</h1>

      <div *ngIf="!currentTenant" class="no-tenant">
        <p>📊 Veuillez sélectionner une entreprise pour gérer ses paramètres</p>
      </div>

      <div *ngIf="currentTenant" class="settings-content">
        <!-- Tabs Navigation -->
        <div class="tabs">
          <button 
            class="tab" 
            [class.active]="activeTab === 'profile'"
            (click)="activeTab = 'profile'">
            🏢 Profil
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab === 'invoice'"
            (click)="activeTab = 'invoice'">
            📄 Factures
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab === 'tax'"
            (click)="activeTab = 'tax'">
            💰 Taxes
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab === 'banking'"
            (click)="activeTab = 'banking'">
            🏦 Bancaires
          </button>
        </div>

        <!-- Profile Tab (US-14) -->
        <div *ngIf="activeTab === 'profile'" class="tab-content">
          <h2>Profil de l'entreprise</h2>
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
            <div class="form-group">
              <label>Nom de l'entreprise *</label>
              <input type="text" formControlName="name" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>SIRET</label>
                <input type="text" formControlName="siret" maxlength="14" />
              </div>
              <div class="form-group">
                <label>Téléphone</label>
                <input type="tel" formControlName="phone" />
              </div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input type="email" formControlName="email" />
            </div>

            <div class="form-group">
              <label>Adresse</label>
              <textarea formControlName="address" rows="3"></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Devise</label>
                <select formControlName="currency">
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
              <div class="form-group">
                <label>TVA par défaut (%)</label>
                <input type="number" formControlName="defaultVatRate" step="0.01" />
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary" [disabled]="profileForm.invalid || saving">
                {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Invoice Settings Tab (US-15) -->
        <div *ngIf="activeTab === 'invoice'" class="tab-content">
          <h2>Configuration des factures</h2>
          <form [formGroup]="invoiceForm" (ngSubmit)="saveInvoiceSettings()">
            <div class="form-row">
              <div class="form-group">
                <label>Préfixe de facture</label>
                <input type="text" formControlName="invoicePrefix" maxlength="10" />
                <small>Ex: INV, FACT, etc.</small>
              </div>
              <div class="form-group">
                <label>Prochain numéro</label>
                <input type="number" formControlName="invoiceNextNumber" min="1" />
              </div>
            </div>

            <div class="form-group">
              <label>Délai de paiement (jours)</label>
              <input type="number" formControlName="paymentTermsDays" min="0" />
              <small>Nombre de jours avant échéance</small>
            </div>

            <div class="form-group">
              <label>Pied de page</label>
              <textarea formControlName="invoiceFooter" rows="4"></textarea>
              <small>Texte affiché en bas de chaque facture (mentions légales, etc.)</small>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary" [disabled]="invoiceForm.invalid || saving">
                {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Tax Settings Tab (US-16) -->
        <div *ngIf="activeTab === 'tax'" class="tab-content">
          <h2>Configuration des taxes</h2>
          <p class="tab-description">Gérez les différents taux de TVA applicables</p>
          
          <!-- Placeholder for tax rates component -->
          <div class="placeholder-component">
            <p>⚠️ Composant de gestion des taux de taxe à implémenter</p>
            <p>Fonctionnalités: Ajouter, modifier, supprimer des taux de TVA</p>
          </div>
        </div>

        <!-- Banking Tab -->
        <div *ngIf="activeTab === 'banking'" class="tab-content">
          <h2>Informations bancaires</h2>
          <form [formGroup]="bankingForm" (ngSubmit)="saveBankingInfo()">
            <div class="form-group">
              <label>Nom de la banque</label>
              <input type="text" formControlName="bankName" />
            </div>

            <div class="form-group">
              <label>IBAN</label>
              <input type="text" formControlName="bankIban" maxlength="34" />
              <small>IBAN au format international</small>
            </div>

            <div class="form-group">
              <label>BIC/SWIFT</label>
              <input type="text" formControlName="bankBic" maxlength="11" />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary" [disabled]="bankingForm.invalid || saving">
                {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Success/Error Messages -->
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
    .settings-container {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    h1 {
      color: #333;
      margin-bottom: 2rem;
    }

    .no-tenant {
      background: #f0f4ff;
      padding: 2rem;
      border-radius: 12px;
      text-align: center;
      color: #667eea;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      border-bottom: 2px solid #e0e0e0;
    }

    .tab {
      padding: 1rem 1.5rem;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      color: #666;
      border-bottom: 3px solid transparent;
      transition: all 0.3s ease;
    }

    .tab:hover {
      color: #667eea;
    }

    .tab.active {
      color: #667eea;
      border-bottom-color: #667eea;
      font-weight: 600;
    }

    .tab-content {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    h2 {
      color: #667eea;
      margin-bottom: 1rem;
    }

    .tab-description {
      color: #666;
      margin-bottom: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #333;
      font-weight: 500;
    }

    input, textarea, select {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: #667eea;
    }

    small {
      display: block;
      margin-top: 0.25rem;
      color: #999;
      font-size: 0.9rem;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 2rem;
    }

    .btn-primary {
      padding: 0.75rem 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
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

    .placeholder-component {
      background: #fff3cd;
      border: 2px dashed #ffc107;
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
    }
  `]
})
export class CompanySettingsComponent implements OnInit {
  activeTab: 'profile' | 'invoice' | 'tax' | 'banking' = 'profile';
  currentTenant: UserTenant | null = null;
  
  profileForm: FormGroup;
  invoiceForm: FormGroup;
  bankingForm: FormGroup;

  saving = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private tenantService: TenantService,
    private companyService: CompanyService
  ) {
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      siret: [''],
      phone: [''],
      email: ['', [Validators.email]],
      address: [''],
      currency: ['EUR'],
      defaultVatRate: [20.00, [Validators.min(0), Validators.max(100)]],
    });

    this.invoiceForm = this.fb.group({
      invoicePrefix: ['INV'],
      invoiceNextNumber: [1, [Validators.min(1)]],
      paymentTermsDays: [30, [Validators.min(0)]],
      invoiceFooter: [''],
    });

    this.bankingForm = this.fb.group({
      bankName: [''],
      bankIban: [''],
      bankBic: [''],
    });
  }

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant: UserTenant | null) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadTenantData(tenant.tenantId);
      }
    });
  }

  async loadTenantData(tenantId: string): Promise<void> {
    try {
      const data = await this.companyService.getTenantDetails(tenantId).toPromise();
      if (data) {
        // Update profile form
        this.profileForm.patchValue({
          name: data.name,
          siret: data.siret || '',
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          currency: data.currency || 'EUR',
          defaultVatRate: data.defaultVatRate || 20.00,
        });

        // Update invoice form
        this.invoiceForm.patchValue({
          invoicePrefix: data.invoicePrefix || 'INV',
          invoiceNextNumber: data.invoiceNextNumber || 1,
          paymentTermsDays: data.paymentTermsDays || 30,
          invoiceFooter: data.invoiceFooter || '',
        });

        // Update banking form
        this.bankingForm.patchValue({
          bankName: data.bankName || '',
          bankIban: data.bankIban || '',
          bankBic: data.bankBic || '',
        });
      }
    } catch (error) {
      console.error('Error loading tenant data:', error);
      this.errorMessage = 'Erreur lors du chargement des données';
    }
  }

  async saveProfile(): Promise<void> {
    if (this.profileForm.invalid || !this.currentTenant) return;

    this.saving = true;
    this.clearMessages();

    try {
      await this.companyService.updateTenantProfile(
        this.currentTenant.tenantId,
        this.profileForm.value
      ).toPromise();
      
      this.successMessage = 'Profil enregistré avec succès!';
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'enregistrement du profil';
      console.error(error);
    } finally {
      this.saving = false;
    }
  }

  async saveInvoiceSettings(): Promise<void> {
    if (this.invoiceForm.invalid || !this.currentTenant) return;

    this.saving = true;
    this.clearMessages();

    try {
      await this.companyService.updateTenantProfile(
        this.currentTenant.tenantId,
        this.invoiceForm.value
      ).toPromise();
      
      this.successMessage = 'Configuration des factures enregistrée!';
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'enregistrement';
      console.error(error);
    } finally {
      this.saving = false;
    }
  }

  async saveBankingInfo(): Promise<void> {
    if (this.bankingForm.invalid || !this.currentTenant) return;

    this.saving = true;
    this.clearMessages();

    try {
      await this.companyService.updateTenantProfile(
        this.currentTenant.tenantId,
        this.bankingForm.value
      ).toPromise();
      
      this.successMessage = 'Informations bancaires enregistrées!';
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'enregistrement';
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
