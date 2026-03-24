import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductSupplierService } from '../../../core/services/product-supplier.service';

interface Quote {
  id: string;
  quoteNumber: string;
  customer: { name: string; email: string };
  totalTTC: number;
}

@Component({
  selector: 'app-send-email',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './send-email.component.html',
  styleUrls: ['./send-email.component.scss'],
})
export class SendEmailComponent implements OnInit, OnDestroy {
  @Input() quote!: Quote;
  @Output() sent = new EventEmitter<boolean>();
  @Output() closed = new EventEmitter<void>();

  submitting = false;
  subject = '';
  message = '';
  recipientEmail = '';

  private destroy$ = new Subject<void>();

  constructor(private productSupplierService: ProductSupplierService) {}

  ngOnInit(): void {
    if (this.quote) {
      this.recipientEmail = this.quote.customer.email;
      this.subject = `Devis n° ${this.quote.quoteNumber} - FinanSee`;
      this.message = this.getDefaultMessage();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getDefaultMessage(): string {
    return `Bonjour,

Veuillez trouver ci-joint notre devis n° ${this.quote.quoteNumber}.

Montant total TTC : ${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(this.quote.totalTTC)}

Cordialement,
L'équipe FinanSee`;
  }

  async submit(): Promise<void> {
    if (!this.subject || !this.message || !this.recipientEmail) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    this.submitting = true;

    try {
      await this.productSupplierService
        .sendQuoteEmail(this.quote.id, {
          subject: this.subject,
          message: this.message,
          recipientEmail: this.recipientEmail,
        })
        .pipe(takeUntil(this.destroy$))
        .toPromise();

      alert('Email envoyé avec succès');
      this.sent.emit(true);
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Erreur lors de l\'envoi de l\'email');
    } finally {
      this.submitting = false;
    }
  }

  close(): void {
    this.closed.emit();
  }
}
