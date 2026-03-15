import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ExpenseService } from '../../../core/services/expense.service';
import { TenantService } from '../../../core/services/tenant.service';
import { Expense, ExpenseCategory, ExpenseStatus, UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-list.component.html',
  styleUrls: ['./expense-list.component.scss']
})
export class ExpenseListComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  expenses: Expense[] = [];
  categories: ExpenseCategory[] = [];
  stats: any = null;
  categoryBreakdown: any[] = [];
  isLoading = false;
  error = '';
  showForm = false;

  filters = this.fb.group({
    status: [''],
    categoryId: ['']
  });

  expenseForm = this.fb.group({
    description: [''],
    amount: [0],
    vatAmount: [0],
    totalAmount: [0],
    date: [new Date().toISOString().slice(0, 10)],
    categoryId: [''],
    paymentMethod: ['Carte'],
    vendor: [''],
    reference: [''],
    notes: ['']
  });

  readonly statuses: ExpenseStatus[] = ['pending', 'validated', 'rejected'];

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService,
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadCategories();
        this.loadData();
      }
    });
  }

  loadCategories(): void {
    if (!this.currentTenant) return;
    this.expenseService.getCategories(this.currentTenant.tenantId).subscribe({
      next: (categories) => (this.categories = categories)
    });
  }

  loadData(): void {
    if (!this.currentTenant) return;
    this.isLoading = true;
    this.error = '';

    this.expenseService
      .getAll(this.currentTenant.tenantId, {
        status: (this.filters.value.status || undefined) as ExpenseStatus | undefined,
        categoryId: this.filters.value.categoryId || undefined
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          this.expenses = response.expenses;
        },
        error: () => {
          this.error = 'Impossible de charger les dépenses';
        }
      });

    this.expenseService.getStats(this.currentTenant.tenantId).subscribe({
      next: (stats) => (this.stats = stats)
    });

    this.expenseService.getByCategory(this.currentTenant.tenantId).subscribe({
      next: (data) => (this.categoryBreakdown = data)
    });
  }

  createExpense(): void {
    if (!this.currentTenant || !this.expenseForm.value.description) return;
    const payload = this.expenseForm.getRawValue();
    this.expenseService.create(this.currentTenant.tenantId, {
      ...payload,
      amount: Number(payload.amount || 0),
      vatAmount: Number(payload.vatAmount || 0),
      totalAmount: Number(payload.totalAmount || 0)
    }).subscribe({
      next: () => {
        this.showForm = false;
        this.loadData();
      },
      error: () => {
        this.error = 'Création de dépense impossible';
      }
    });
  }

  updateStatus(expense: Expense, status: ExpenseStatus): void {
    if (!this.currentTenant) return;
    this.expenseService.updateStatus(expense.id, this.currentTenant.tenantId, status).subscribe({
      next: () => this.loadData(),
      error: () => {
        this.error = 'Mise à jour du statut impossible';
      }
    });
  }

  formatCurrency(value: number | string | null | undefined): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }
}
