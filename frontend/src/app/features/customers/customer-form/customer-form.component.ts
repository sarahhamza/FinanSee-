import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductSupplierService } from '../../../core/services/product-supplier.service';

interface CustomerData {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  country?: string;
  sector?: string;
  companySize?: string;
  taxId?: string;
  paymentTermsDays?: number;
  paymentMethods?: string | string[];
  creditLimit?: number;
}

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.scss'],
})
export class CustomerFormComponent implements OnInit, OnDestroy {
  @Input() customer: CustomerData | null = null;
  @Output() saved = new EventEmitter<CustomerData>();
  @Output() closed = new EventEmitter<void>();

  submitting = false;
  formData: CustomerData = {
    name: '',
    email: '',
    phone: '',
    address: '',
    postalCode: '',
    city: '',
    country: '',
    sector: '',
    companySize: '',
    taxId: '',
    paymentTermsDays: 30,
    paymentMethods: 'virement',
    creditLimit: 0,
  };

  private destroy$ = new Subject<void>();

  constructor(private service: ProductSupplierService) {}

  ngOnInit(): void {
    if (this.customer) {
      this.formData = { ...this.customer };
      if (Array.isArray(this.formData.paymentMethods)) {
        this.formData.paymentMethods = this.formData.paymentMethods.join(', ');
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  submit(): void {
    if (!this.formData.name || !this.formData.email) {
      alert('Veuillez remplir les champs requis (Nom et Email)');
      return;
    }

    this.submitting = true;

    const data: any = { ...this.formData };
    if (typeof data.paymentMethods === 'string') {
      data.paymentMethods = data.paymentMethods.split(',').map((m: string) => m.trim());
    }

    if (this.customer?.id) {
      this.service
        .updateCustomer(this.customer.id, data)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (result) => {
            alert('Client mise à jour avec succès');
            this.saved.emit(result);
            this.submitting = false;
          },
          error: (error) => {
            console.error('Error updating customer:', error);
            alert('Erreur lors de la mise à jour du client');
            this.submitting = false;
          },
        });
    } else {
      this.service
        .createCustomer(data)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (result) => {
            alert('Client créé avec succès');
            this.saved.emit(result);
            this.submitting = false;
          },
          error: (error) => {
            console.error('Error creating customer:', error);
            alert('Erreur lors de la création du client');
            this.submitting = false;
          },
        });
    }
  }

  close(): void {
    this.closed.emit();
  }
}
