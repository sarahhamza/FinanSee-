import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TenantService } from '../../../core/services/tenant.service';
import { CompanyService, TaxRate, TenantProfile } from '../../../core/services/company.service';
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

          <form [formGroup]="taxForm" (ngSubmit)="saveTaxRate()" class="tax-form">
            <div class="form-row">
              <div class="form-group">
                <label>Nom du taux</label>
                <input type="text" formControlName="name" placeholder="Ex: TVA normale" />
              </div>
              <div class="form-group">
                <label>Taux (%)</label>
                <input type="number" formControlName="rate" min="0" max="100" step="0.01" />
              </div>
            </div>

            <label class="checkbox-row">
              <input type="checkbox" formControlName="isDefault" />
              <span>Définir comme taux par défaut</span>
            </label>

            <div class="form-actions">
              <button type="button" class="btn-secondary" *ngIf="editingTaxRateId" (click)="cancelTaxEdit()">
                Annuler
              </button>
              <button type="submit" class="btn-primary" [disabled]="taxForm.invalid || saving">
                {{ saving ? 'Enregistrement...' : (editingTaxRateId ? 'Mettre à jour' : 'Ajouter') }}
              </button>
            </div>
          </form>

          <div class="tax-list" *ngIf="taxRates.length > 0; else emptyTaxRates">
            <div class="tax-row" *ngFor="let taxRate of taxRates">
              <div>
                <p class="tax-name">
                  {{ taxRate.name }}
                  <span class="default-badge" *ngIf="taxRate.isDefault">Défaut</span>
                </p>
                <p class="tax-rate-value">{{ taxRate.rate }}%</p>
              </div>
              <div class="tax-actions">
                <button type="button" class="btn-inline" (click)="startEditTaxRate(taxRate)">Modifier</button>
                <button type="button" class="btn-inline danger" (click)="deleteTaxRate(taxRate)">Supprimer</button>
              </div>
            </div>
          </div>

          <ng-template #emptyTaxRates>
            <div class="empty-state" *ngIf="!taxLoading">
              Aucun taux configuré pour le moment.
            </div>
          </ng-template>

          <div class="empty-state" *ngIf="taxLoading">
            Chargement des taux en cours...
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

    .tax-form {
      background: #f9fafb;
      border: 1px solid #eceff3;
      border-radius: 10px;
      padding: 1rem;
      margin-bottom: 1rem;
    }

    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.25rem;
      color: #374151;
      font-size: 0.95rem;
    }

    .checkbox-row input {
      width: auto;
    }

    .tax-list {
      display: grid;
      gap: 0.75rem;
      margin-top: 1rem;
    }

    .tax-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: 1px solid #eceff3;
      border-radius: 10px;
      padding: 0.85rem 1rem;
      background: #fff;
    }

    .tax-name {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .tax-rate-value {
      margin: 0.2rem 0 0;
      color: #6b7280;
      font-size: 0.95rem;
    }

    .default-badge {
      background: #e6f4ea;
      color: #1f7a3e;
      border-radius: 999px;
      font-size: 0.75rem;
      padding: 0.1rem 0.55rem;
      font-weight: 600;
    }

    .tax-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-inline {
      border: 1px solid #d7dbe0;
      background: #fff;
      border-radius: 8px;
      padding: 0.35rem 0.75rem;
      cursor: pointer;
    }

    .btn-inline.danger {
      border-color: #efb7bd;
      color: #b4232f;
    }

    .btn-secondary {
      padding: 0.75rem 1rem;
      border: 1px solid #d7dbe0;
      background: #fff;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      margin-right: 0.5rem;
    }

    .empty-state {
      background: #f8fafc;
      border: 1px dashed #cbd5e1;
      color: #475569;
      padding: 1rem;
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
  taxForm: FormGroup;
  taxRates: TaxRate[] = [];
  editingTaxRateId: string | null = null;
  taxLoading = false;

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

    this.taxForm = this.fb.group({
      name: ['', Validators.required],
      rate: [20, [Validators.required, Validators.min(0), Validators.max(100)]],
      isDefault: [false],
    });
  }

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant: UserTenant | null) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadTenantData(tenant.tenantId);
        this.loadTaxRates(tenant.tenantId);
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

  async loadTaxRates(tenantId: string): Promise<void> {
    this.taxLoading = true;
    try {
      this.taxRates = await this.companyService.getTaxRates(tenantId).toPromise() || [];
    } catch (error) {
      console.error('Error loading tax rates:', error);
      this.errorMessage = 'Erreur lors du chargement des taux de taxe';
    } finally {
      this.taxLoading = false;
    }
  }

  startEditTaxRate(taxRate: TaxRate): void {
    this.editingTaxRateId = taxRate.id || null;
    this.taxForm.patchValue({
      name: taxRate.name,
      rate: taxRate.rate,
      isDefault: taxRate.isDefault,
    });
  }

  cancelTaxEdit(): void {
    this.editingTaxRateId = null;
    this.taxForm.reset({
      name: '',
      rate: 20,
      isDefault: false,
    });
  }

  async saveTaxRate(): Promise<void> {
    if (this.taxForm.invalid || !this.currentTenant) {
      return;
    }

    this.saving = true;
    this.clearMessages();

    const tenantId = this.currentTenant.tenantId;
    const payload = {
      tenantId,
      name: this.taxForm.value.name,
      rate: Number(this.taxForm.value.rate),
      isDefault: Boolean(this.taxForm.value.isDefault),
    };

    try {
      if (this.editingTaxRateId) {
        await this.companyService.updateTaxRate(this.editingTaxRateId, tenantId, payload).toPromise();
        this.successMessage = 'Taux de taxe mis à jour';
      } else {
        await this.companyService.createTaxRate(payload).toPromise();
        this.successMessage = 'Taux de taxe ajouté';
      }

      await this.loadTaxRates(tenantId);
      this.cancelTaxEdit();
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'enregistrement du taux de taxe';
      console.error(error);
    } finally {
      this.saving = false;
    }
  }

  async deleteTaxRate(taxRate: TaxRate): Promise<void> {
    if (!this.currentTenant || !taxRate.id) {
      return;
    }

    const confirmed = window.confirm(`Supprimer le taux "${taxRate.name}" ?`);
    if (!confirmed) {
      return;
    }

    this.saving = true;
    this.clearMessages();

    try {
      await this.companyService.deleteTaxRate(taxRate.id, this.currentTenant.tenantId).toPromise();
      this.successMessage = 'Taux de taxe supprimé';
      await this.loadTaxRates(this.currentTenant.tenantId);
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de la suppression du taux de taxe';
      console.error(error);
    } finally {
      this.saving = false;
    }
  }
}
