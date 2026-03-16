import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TenantService } from '../../core/services/tenant.service';
import { UserTenant } from '../../core/models/tenant.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  userName = '';

  constructor(
    public router: Router,
    private authService: AuthService,
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    // Get current tenant
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
    });

    // Get user info
    const user = this.authService.getStoredUser() || {};
    this.userName = user.firstName || user.name || user.email || '';
  }

  navigateToInvoices(): void {
    this.router.navigate(['/invoices']);
  }

  navigateToExpenses(): void {
    this.router.navigate(['/expenses']);
  }

  navigateToClients(): void {
    this.router.navigate(['/clients']);
  }

  navigateToCompanySettings(): void {
    this.router.navigate(['/settings/company']);
  }
}

