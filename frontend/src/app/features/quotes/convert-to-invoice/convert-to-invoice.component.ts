import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { ProductSupplierService } from "../../../core/services/product-supplier.service";
import {
  BankAccountService,
  BankAccount,
} from "../../../core/services/bank-account.service";
import { ChangeDetectorRef } from "@angular/core";
interface Quote {
  id: string;
  quoteNumber: string;
  customer: { name: string };
  totalTTC: number;
}

@Component({
  selector: "app-convert-to-invoice",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./convert-to-invoice.component.html",
  styleUrls: ["./convert-to-invoice.component.scss"],
})
export class ConvertToInvoiceComponent implements OnInit, OnDestroy {
  @Input() quote!: Quote;
  @Output() converted = new EventEmitter<boolean>();
  @Output() closed = new EventEmitter<void>();

  submitting = false;
  bankAccounts: BankAccount[] = [];
  selectedBankAccountId: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private productSupplierService: ProductSupplierService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private bankAccountService: BankAccountService,
  ) {}

  ngOnInit(): void {
    this.loadBankAccounts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBankAccounts(): void {
    this.bankAccountService
      .getBankAccounts({ isActive: true })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (accounts) => {
          this.bankAccounts = accounts;

          const defaultAccount = accounts.find((acc) => acc.isDefault);
          if (defaultAccount) {
            this.selectedBankAccountId = defaultAccount.id;
          }

          this.cdr.detectChanges(); // 🔥 IMPORTANT
        },
        error: (error) => {
          console.error("Error loading bank accounts:", error);
        },
      });
  }

  async submit(): Promise<void> {
    if (!confirm("Êtes-vous sûr de vouloir convertir ce devis en facture ?")) {
      return;
    }

    this.submitting = true;

    try {
      const response = await this.productSupplierService
        .convertQuoteToInvoice(
          this.quote.id,
          this.selectedBankAccountId || undefined,
        )
        .pipe(takeUntil(this.destroy$))
        .toPromise();

      console.log("Conversion response:", response);

      alert("Devis converti en facture avec succès");
      this.converted.emit(true);

      // Navigate to the invoice detail view using the response invoice
      if (response?.invoice?.id) {
        console.log("Navigating to invoice:", response.invoice.id);
        setTimeout(() => {
          this.router.navigate(["/invoices", response.invoice.id]);
        }, 500);
      } else {
        console.warn("No invoice ID in response");
      }
    } catch (error: any) {
      console.error("Error converting quote:", error);
      const errorMessage =
        error?.error?.message ||
        error?.message ||
        "Erreur lors de la conversion du devis";
      alert(errorMessage);
    } finally {
      this.submitting = false;
    }
  }

  close(): void {
    this.closed.emit();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  }
}
