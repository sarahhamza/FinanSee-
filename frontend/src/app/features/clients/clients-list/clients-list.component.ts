import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ClientService } from '../../../core/services/client.service';
import { TenantService } from '../../../core/services/tenant.service';
import { Client, UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './clients-list.component.html',
  styleUrls: ['./clients-list.component.scss']
})
export class ClientsListComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  clients: Client[] = [];
  stats: any = null;
  isLoading = false;
  error = '';
  showForm = false;
  editingClient: Client | null = null;

  filterForm = this.fb.group({
    search: [''],
    isActive: ['all']
  });

  clientForm = this.fb.group({
    name: [''],
    contactName: [''],
    email: [''],
    phone: [''],
    address: [''],
    siret: [''],
    vatNumber: [''],
    paymentTermsDays: [30],
    creditLimit: [null as number | null],
    notes: [''],
    isActive: [true]
  });

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadData();
      }
    });
  }

  loadData(): void {
    if (!this.currentTenant) return;
    this.isLoading = true;
    this.error = '';

    const isActiveValue = this.filterForm.value.isActive;
    const isActive = isActiveValue === 'all' ? undefined : isActiveValue === 'true';

    this.clientService
      .getAll(this.currentTenant.tenantId, {
        search: this.filterForm.value.search || undefined,
        isActive
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          this.clients = response.clients;
        },
        error: () => {
          this.error = 'Impossible de charger les clients';
        }
      });

    this.clientService.getStats(this.currentTenant.tenantId).subscribe({
      next: (stats) => (this.stats = stats)
    });
  }

  openCreateForm(): void {
    this.showForm = true;
    this.editingClient = null;
    this.clientForm.reset({
      name: '',
      contactName: '',
      email: '',
      phone: '',
      address: '',
      siret: '',
      vatNumber: '',
      paymentTermsDays: 30,
      creditLimit: null,
      notes: '',
      isActive: true
    });
  }

  editClient(client: Client): void {
    this.showForm = true;
    this.editingClient = client;
    this.clientForm.patchValue({
      name: client.name,
      contactName: client.contactName || '',
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || '',
      siret: client.siret || '',
      vatNumber: client.vatNumber || '',
      paymentTermsDays: client.paymentTermsDays,
      creditLimit: client.creditLimit || null,
      notes: client.notes || '',
      isActive: client.isActive
    });
  }

  saveClient(): void {
    if (!this.currentTenant || !this.clientForm.value.name) return;

    const raw = this.clientForm.getRawValue();
    const payload: Partial<Client> = {
      name: raw.name || '',
      contactName: raw.contactName || undefined,
      email: raw.email || undefined,
      phone: raw.phone || undefined,
      address: raw.address || undefined,
      siret: raw.siret || undefined,
      vatNumber: raw.vatNumber || undefined,
      paymentTermsDays: raw.paymentTermsDays ?? 30,
      creditLimit: raw.creditLimit ?? undefined,
      notes: raw.notes || undefined,
      isActive: raw.isActive ?? true,
    };
    const request = this.editingClient
      ? this.clientService.update(this.editingClient.id, this.currentTenant.tenantId, payload)
      : this.clientService.create(this.currentTenant.tenantId, payload);

    request.subscribe({
      next: () => {
        this.showForm = false;
        this.loadData();
      },
      error: () => {
        this.error = 'Impossible d\'enregistrer le client';
      }
    });
  }

  deleteClient(client: Client): void {
    if (!this.currentTenant) return;
    const confirmed = window.confirm(`Supprimer ${client.name} ?`);
    if (!confirmed) return;

    this.clientService.delete(client.id, this.currentTenant.tenantId).subscribe({
      next: () => this.loadData(),
      error: (err) => {
        this.error = err?.error?.error || 'Suppression impossible';
      }
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.editingClient = null;
  }

  formatCurrency(value: number | string | null | undefined): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }
}
