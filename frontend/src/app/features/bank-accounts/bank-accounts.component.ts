import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BankAccountService, BankAccount } from '../../core/services/bank-account.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-bank-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="bank-accounts-container p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold text-gray-900">Bank Accounts</h1>
        <button
          (click)="openAddForm()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          + Add Bank Account
        </button>
      </div>

      <!-- Search and Filter -->
      <div class="bg-white rounded-lg shadow mb-6 p-4">
        <input
          [(ngModel)]="searchText"
          (ngModelChange)="onSearch()"
          type="text"
          placeholder="Search by bank name, account holder, or IBAN..."
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <!-- Bank Accounts List -->
      <div class="grid gap-6">
        <div
          *ngFor="let account of bankAccounts"
          class="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition"
        >
          <div class="p-6">
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-4">
                <!-- Bank Logo -->
                <div *ngIf="account.logoUrl" class="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                  <img [src]="account.logoUrl" [alt]="account.bankName" class="w-full h-full object-cover" />
                </div>
                <div *ngIf="!account.logoUrl" class="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                  <span class="text-white font-bold text-sm text-center px-1">{{ account.bankName | slice: 0: 3 }}</span>
                </div>

                <div>
                  <h2 class="text-xl font-bold text-gray-900">{{ account.bankName }}</h2>
                  <p class="text-gray-600 text-sm">{{ account.accountHolder }}</p>
                  <div class="mt-2 flex gap-2">
                    <span
                      *ngIf="account.isDefault"
                      class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold"
                    >
                      Default
                    </span>
                    <span
                      *ngIf="!account.isActive"
                      class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold"
                    >
                      Inactive
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex gap-2">
                <button
                  (click)="editAccount(account)"
                  class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition text-sm"
                >
                  Edit
                </button>
                <button
                  (click)="deleteAccount(account.id)"
                  class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition text-sm"
                >
                  Delete
                </button>
              </div>
            </div>

            <!-- Bank Account Details -->
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div class="bg-gray-50 p-3 rounded">
                <p class="text-gray-600 font-semibold">IBAN</p>
                <p class="text-gray-900 font-mono">{{ account.bankIban }}</p>
              </div>
              <div class="bg-gray-50 p-3 rounded">
                <p class="text-gray-600 font-semibold">BIC</p>
                <p class="text-gray-900 font-mono">{{ account.bankBic }}</p>
              </div>
              <div class="bg-gray-50 p-3 rounded">
                <p class="text-gray-600 font-semibold">Account Number</p>
                <p class="text-gray-900 font-mono">{{ account.accountNumber }}</p>
              </div>
              <div *ngIf="account.routingNumber" class="bg-gray-50 p-3 rounded">
                <p class="text-gray-600 font-semibold">Routing Number</p>
                <p class="text-gray-900 font-mono">{{ account.routingNumber }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="bankAccounts.length === 0" class="bg-white rounded-lg shadow p-12 text-center">
        <p class="text-gray-600 text-lg mb-4">No bank accounts found</p>
        <button
          (click)="openAddForm()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          Add your first bank account
        </button>
      </div>

      <!-- Add/Edit Modal -->
      <div *ngIf="showForm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
          <div class="p-6">
            <h2 class="text-2xl font-bold mb-6">{{ editingId ? 'Edit Bank Account' : 'Add Bank Account' }}</h2>

            <form (ngSubmit)="saveBankAccount()" class="grid grid-cols-1 gap-4">
              <!-- Bank Name -->
              <div>
                <label class="block text-gray-700 font-semibold mb-2">Bank Name *</label>
                <input
                  [(ngModel)]="formData.bankName"
                  name="bankName"
                  type="text"
                  placeholder="e.g., BNP Paribas"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <!-- Account Holder -->
              <div>
                <label class="block text-gray-700 font-semibold mb-2">Account Holder *</label>
                <input
                  [(ngModel)]="formData.accountHolder"
                  name="accountHolder"
                  type="text"
                  placeholder="e.g., MyCompany Inc."
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <!-- IBAN -->
              <div>
                <label class="block text-gray-700 font-semibold mb-2">IBAN *</label>
                <input
                  [(ngModel)]="formData.bankIban"
                  name="bankIban"
                  type="text"
                  placeholder="e.g., FR1420041010050500013M02606"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <!-- BIC -->
              <div>
                <label class="block text-gray-700 font-semibold mb-2">BIC *</label>
                <input
                  [(ngModel)]="formData.bankBic"
                  name="bankBic"
                  type="text"
                  placeholder="e.g., BNPAFR2S"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <!-- Account Number -->
              <div>
                <label class="block text-gray-700 font-semibold mb-2">Account Number *</label>
                <input
                  [(ngModel)]="formData.accountNumber"
                  name="accountNumber"
                  type="text"
                  placeholder="e.g., 0500013M026"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <!-- Logo URL -->
              <div>
                <label class="block text-gray-700 font-semibold mb-2">Bank Logo URL</label>
                <input
                  [(ngModel)]="formData.logoUrl"
                  name="logoUrl"
                  type="url"
                  placeholder="e.g., https://example.com/logo.png"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <!-- Optional Fields -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-gray-700 font-semibold mb-2">Routing Number</label>
                  <input
                    [(ngModel)]="formData.routingNumber"
                    name="routingNumber"
                    type="text"
                    placeholder="Optional"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label class="block text-gray-700 font-semibold mb-2">Swift Code</label>
                  <input
                    [(ngModel)]="formData.swiftCode"
                    name="swiftCode"
                    type="text"
                    placeholder="Optional"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <!-- Checkboxes -->
              <div class="flex gap-6">
                <label class="flex items-center gap-2 text-gray-700">
                  <input
                    [(ngModel)]="formData.isDefault"
                    name="isDefault"
                    type="checkbox"
                    class="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Set as default account</span>
                </label>
                <label class="flex items-center gap-2 text-gray-700">
                  <input
                    [(ngModel)]="formData.isActive"
                    name="isActive"
                    type="checkbox"
                    class="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Active</span>
                </label>
              </div>

              <!-- Buttons -->
              <div class="flex gap-4 mt-6">
                <button
                  type="submit"
                  class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition font-semibold"
                >
                  {{ editingId ? 'Update' : 'Create' }}
                </button>
                <button
                  type="button"
                  (click)="closeForm()"
                  class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-900 px-4 py-2 rounded-lg transition font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .bank-accounts-container {
        background-color: #f9fafb;
        min-height: 100vh;
      }
    `,
  ],
})
export class BankAccountsComponent implements OnInit, OnDestroy {
  bankAccounts: BankAccount[] = [];
  searchText = '';
  showForm = false;
  editingId: string | null = null;
  private destroy$ = new Subject<void>();

  formData: any = {
    bankName: '',
    bankIban: '',
    bankBic: '',
    accountHolder: '',
    accountNumber: '',
    routingNumber: '',
    swiftCode: '',
    logoUrl: '',
    isDefault: false,
    isActive: true,
  };

  constructor(private bankAccountService: BankAccountService) {}

  ngOnInit() {
    this.loadBankAccounts();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBankAccounts() {
    this.bankAccountService
      .getBankAccounts({ search: this.searchText })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (accounts) => {
          this.bankAccounts = accounts;
        },
        error: (error) => {
          console.error('Error loading bank accounts:', error);
          const errorMessage = error?.error?.message || error?.message || 'Failed to load bank accounts';
          const statusCode = error?.status || 'Unknown';
          alert(`Failed to load bank accounts (${statusCode}): ${errorMessage}`);
        },
      });
  }

  onSearch() {
    this.loadBankAccounts();
  }

  openAddForm() {
    this.editingId = null;
    this.resetForm();
    this.showForm = true;
  }

  editAccount(account: BankAccount) {
    this.editingId = account.id;
    this.formData = { ...account };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.resetForm();
  }

  resetForm() {
    this.formData = {
      bankName: '',
      bankIban: '',
      bankBic: '',
      accountHolder: '',
      accountNumber: '',
      routingNumber: '',
      swiftCode: '',
      logoUrl: '',
      isDefault: false,
      isActive: true,
    };
  }

  saveBankAccount() {
    if (!this.formData.bankName || !this.formData.bankIban || !this.formData.bankBic || !this.formData.accountHolder || !this.formData.accountNumber) {
      alert('Please fill in all required fields');
      return;
    }

    if (this.editingId) {
      this.bankAccountService
        .updateBankAccount(this.editingId, this.formData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.closeForm();
            this.loadBankAccounts();
            alert('Bank account updated successfully');
          },
          error: (error) => {
            console.error('Error updating bank account:', error);
            const errorMessage = error?.error?.message || error?.message || 'Unknown error';
            const statusCode = error?.status || 'Unknown';
            alert(`Failed to update bank account (HTTP ${statusCode}): ${errorMessage}`);
          },
        });
    } else {
      this.bankAccountService
        .createBankAccount(this.formData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.closeForm();
            this.loadBankAccounts();
            alert('Bank account created successfully');
          },
          error: (error) => {
            console.error('Error creating bank account:', error);
            const errorMessage = error?.error?.message || error?.message || 'Unknown error';
            const statusCode = error?.status || 'Unknown';
            if (statusCode === 404) {
              alert(`Failed to create bank account: API endpoint not found (404). Make sure the backend server is running and routes are properly registered.`);
            } else if (statusCode === 401 || statusCode === 403) {
              alert(`Failed to create bank account: You don't have permission to perform this action (HTTP ${statusCode})`);
            } else {
              alert(`Failed to create bank account (HTTP ${statusCode}): ${errorMessage}`);
            }
          },
        });
    }
  }

  deleteAccount(id: string) {
    if (confirm('Are you sure you want to delete this bank account?')) {
      this.bankAccountService
        .deleteBankAccount(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadBankAccounts();
            alert('Bank account deleted successfully');
          },
          error: (error) => {
            console.error('Error deleting bank account:', error);
            const errorMessage = error?.error?.message || error?.message || 'Unknown error';
            const statusCode = error?.status || 'Unknown';
            alert(`Failed to delete bank account (HTTP ${statusCode}): ${errorMessage}`);
          },
        });
    }
  }
}
