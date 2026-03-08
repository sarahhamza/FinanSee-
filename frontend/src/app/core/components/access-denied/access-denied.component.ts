import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { TenantService } from '../../services/tenant.service';
import { UserTenant } from '../../models/tenant.models';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.scss']
})
export class AccessDeniedComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  requiredRole: string = '';
  currentRole: string = '';
  attemptedAction: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    // Get current tenant
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
      this.currentRole = tenant?.roleName || '';
    });

    // Get query parameters
    this.route.queryParams.subscribe(params => {
      this.requiredRole = params['requiredRole'] || 'Business Owner/Business Admin';
      this.attemptedAction = params['action'] || 'cette fonctionnalité';
    });
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goToHome(): void {
    this.router.navigate(['/home']);
  }

  contactOwner(): void {
    // Open email client or show contact info
    alert('Fonctionnalité à venir : Contacter le Business Owner');
  }
}
