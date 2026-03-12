import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TenantService } from '../../../core/services/tenant.service';
import { CompanyService, TenantProfile } from '../../../core/services/company.service';
import { TaxRateService } from '../../../core/services/tax-rate.service';
import { UserTenant, TaxRate } from '../../../core/models/tenant.models';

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
          <p class="tab-description">Gérez les différents taux de TVA applicables à vos factures</p>
          
          <!-- Add New Tax Rate Form -->
          <div class="tax-form-section">
            <h3>{{ editingTaxRate ? 'Modifier un taux' : 'Ajouter un taux de taxe' }}</h3>
            <form [formGroup]="taxForm" (ngSubmit)="saveTaxRate()" class="tax-form">
              <div class="form-row">
                <div class="form-group">
                  <label>Nom du taux *</label>
                  <input type="text" formControlName="name" placeholder="Ex: TVA Standard, TVA Réduite" />
                  <small>Exemple: TVA 20%, TVA 10%, TVA 5.5%</small>
                </div>
                <div class="form-group">
                  <label>Taux (%) *</label>
                  <input type="number" formControlName="rate" step="0.01" min="0" max="100" placeholder="20.00" />
                  <small>Exemple: 20.00 pour 20%</small>
                </div>
              </div>
              
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" formControlName="isDefault" />
                  <span>Définir comme taux par défaut</span>
                </label>
                <small>Le taux par défaut sera présélectionné lors de la création de factures</small>
              </div>

              <div class="form-actions">
                <button type="button" class="btn-secondary" *ngIf="editingTaxRate" (click)="cancelEditTaxRate()">
                  Annuler
                </button>
                <button type="submit" class="btn-primary" [disabled]="taxForm.invalid || saving">
                  {{ saving ? 'Enregistrement...' : (editingTaxRate ? 'Modifier' : 'Ajouter') }}
                </button>
              </div>
            </form>
          </div>

          <!-- Tax Rates List -->
          <div class="tax-rates-list">
            <h3>Taux de taxe configurés</h3>
            <div *ngIf="taxRates.length === 0" class="empty-state">
              <p>📋 Aucun taux de taxe configuré. Ajoutez votre premier taux ci-dessus.</p>
            </div>
            
            <div *ngIf="taxRates.length > 0" class="tax-rates-grid">
              <div *ngFor="let taxRate of taxRates" class="tax-rate-card" [class.default]="taxRate.isDefault">
                <div class="tax-rate-info">
                  <div class="tax-rate-name">
                    {{ taxRate.name }}
                    <span class="badge" *ngIf="taxRate.isDefault">Par défaut</span>
                  </div>
                  <div class="tax-rate-value">{{ taxRate.rate }}%</div>
                </div>
                <div class="tax-rate-actions">
                  <button class="btn-icon" (click)="editTaxRate(taxRate)" title="Modifier">
                    ✏️
                  </button>
                  <button class="btn-icon" (click)="deleteTaxRate(taxRate.id)" title="Supprimer" [disabled]="taxRate.isDefault">
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Banking Tab -->
        <div *ngIf="activeTab === 'banking'" class="tab-content">
          <h2>Informations bancaires</h2>
          <p class="tab-description">Renseignez vos coordonnées bancaires pour les afficher sur vos factures</p>
          
          <form [formGroup]="bankingForm" (ngSubmit)="saveBankingInfo()">
            <div class="form-group">
              <label>Nom de la banque *</label>
              <input type="text" formControlName="bankName" placeholder="Banque Populaire" />
              <small class="example">💡 Exemple: <strong>Banque Populaire</strong>, <strong>Crédit Agricole</strong>, <strong>BNP Paribas</strong></small>
            </div>

            <div class="form-group">
              <label>IBAN (Numéro de compte international) *</label>
              <input type="text" formControlName="bankIban" maxlength="34" placeholder="FR76 1234 5678 9012 3456 7890 123" />
              <small class="example">💡 Exemple: <strong>FR76 1234 5678 9012 3456 7890 123</strong> (27 caractères pour la France)</small>
              <small>Format: 2 lettres (pays) + 2 chiffres (clé) + code banque + numéro de compte</small>
            </div>

            <div class="form-group">
              <label>BIC/SWIFT (Code d'identification de la banque) *</label>
              <input type="text" formControlName="bankBic" maxlength="11" placeholder="BNPAFRPPXXX" />
              <small class="example">💡 Exemple: <strong>BNPAFRPPXXX</strong> (BNP Paribas), <strong>AGRIFRPPXXX</strong> (Crédit Agricole)</small>
              <small>Code de 8 ou 11 caractères - vous le trouverez sur votre RIB</small>
            </div>

            <div class="banking-info-box">
              <h4>📄 Où trouver ces informations ?</h4>
              <p>Toutes ces informations sont disponibles sur votre <strong>RIB (Relevé d'Identité Bancaire)</strong>.</p>
              <ul>
                <li><strong>IBAN</strong>: Ligne commençant par FR suivie de chiffres</li>
                <li><strong>BIC/SWIFT</strong>: Code court en majuscules (ex: BNPAFRPPXXX)</li>
                <li><strong>Nom de la banque</strong>: Mentionné en haut du RIB</li>
              </ul>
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

    /* Tax Management Styles */
    .tax-form-section {
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .tax-form-section h3 {
      color: #333;
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }

    .tax-form {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }

    .checkbox-label input[type="checkbox"] {
      width: auto;
      cursor: pointer;
    }

    .checkbox-label span {
      font-weight: 500;
    }

    .tax-rates-list {
      margin-top: 2rem;
    }

    .tax-rates-list h3 {
      color: #333;
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      background: #f8f9fa;
      border-radius: 8px;
      color: #666;
    }

    .tax-rates-grid {
      display: grid;
      gap: 1rem;
    }

    .tax-rate-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      background: white;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .tax-rate-card:hover {
      border-color: #667eea;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
    }

    .tax-rate-card.default {
      border-color: #667eea;
      background: linear-gradient(135deg, #f0f4ff 0%, #ffffff 100%);
    }

    .tax-rate-info {
      flex: 1;
    }

    .tax-rate-name {
      font-weight: 600;
      color: #333;
      margin-bottom: 0.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .tax-rate-value {
      font-size: 1.25rem;
      color: #667eea;
      font-weight: 700;
    }

    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: #667eea;
      color: white;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .tax-rate-actions {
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

    .btn-secondary {
      padding: 0.75rem 2rem;
      background: white;
      color: #667eea;
      border: 2px solid #667eea;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-secondary:hover {
      background: #f0f4ff;
    }

    /* Banking Styles */
    .example {
      display: block;
      margin-top: 0.5rem;
      color: #667eea;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .example strong {
      color: #764ba2;
    }

    .banking-info-box {
      background: linear-gradient(135deg, #e0f2ff 0%, #f0f4ff 100%);
      padding: 1.5rem;
      border-radius: 8px;
      margin: 1.5rem 0;
      border-left: 4px solid #667eea;
    }

    .banking-info-box h4 {
      color: #667eea;
      margin-bottom: 0.75rem;
      font-size: 1rem;
    }

    .banking-info-box p {
      color: #333;
      margin-bottom: 0.75rem;
      line-height: 1.6;
    }

    .banking-info-box ul {
      margin: 0;
      padding-left: 1.5rem;
    }

    .banking-info-box li {
      color: #555;
      margin-bottom: 0.5rem;
      line-height: 1.6;
    }

    .banking-info-box strong {
      color: #667eea;
      font-weight: 600;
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
  editingTaxRate: TaxRate | null = null;

  saving = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private tenantService: TenantService,
    private companyService: CompanyService,
    private taxRateService: TaxRateService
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
      rate: [20.00, [Validators.required, Validators.min(0), Validators.max(100)]],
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

  // Tax Management Methods
  async loadTaxRates(tenantId: string): Promise<void> {
    try {
      this.taxRates = await this.taxRateService.getTaxRates(tenantId).toPromise() || [];
    } catch (error) {
      console.error('Error loading tax rates:', error);
      this.errorMessage = 'Erreur lors du chargement des taux de taxe';
    }
  }

  async saveTaxRate(): Promise<void> {
    if (this.taxForm.invalid || !this.currentTenant) return;

    this.saving = true;
    this.clearMessages();

    try {
      const taxData = {
        tenantId: this.currentTenant.tenantId,
        name: this.taxForm.value.name,
        rate: this.taxForm.value.rate,
        isDefault: this.taxForm.value.isDefault || false,
      };

      if (this.editingTaxRate) {
        // Update existing tax rate
        await this.taxRateService.updateTaxRate(
          this.editingTaxRate.id,
          this.currentTenant.tenantId,
          {
            name: taxData.name,
            rate: taxData.rate,
            isDefault: taxData.isDefault,
          }
        ).toPromise();
        this.successMessage = 'Taux de taxe modifié avec succès!';
      } else {
        // Create new tax rate
        await this.taxRateService.createTaxRate(taxData).toPromise();
        this.successMessage = 'Taux de taxe ajouté avec succès!';
      }

      // Reload tax rates
      await this.loadTaxRates(this.currentTenant.tenantId);
      
      // Reset form
      this.taxForm.reset({ name: '', rate: 20.00, isDefault: false });
      this.editingTaxRate = null;
      
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de l\'enregistrement du taux';
      console.error(error);
    } finally {
      this.saving = false;
    }
  }

  editTaxRate(taxRate: TaxRate): void {
    this.editingTaxRate = taxRate;
    this.taxForm.patchValue({
      name: taxRate.name,
      rate: taxRate.rate,
      isDefault: taxRate.isDefault,
    });
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEditTaxRate(): void {
    this.editingTaxRate = null;
    this.taxForm.reset({ name: '', rate: 20.00, isDefault: false });
  }

  async deleteTaxRate(taxRateId: string): Promise<void> {
    if (!this.currentTenant) return;

    const confirmed = confirm('Êtes-vous sûr de vouloir supprimer ce taux de taxe ?');
    if (!confirmed) return;

    try {
      await this.taxRateService.deleteTaxRate(taxRateId, this.currentTenant.tenantId).toPromise();
      this.successMessage = 'Taux de taxe supprimé avec succès!';
      await this.loadTaxRates(this.currentTenant.tenantId);
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error: any) {
      this.errorMessage = error?.error?.error || 'Erreur lors de la suppression';
      console.error(error);
    }
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
