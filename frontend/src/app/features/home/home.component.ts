import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TenantService } from '../../core/services/tenant.service';
import { AuthService } from '../../core/services/auth.service';
import { UserTenant } from '../../core/models/tenant.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  userTenants: UserTenant[] = [];
  userName: string = '';

  constructor(
    private tenantService: TenantService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get user info from localStorage or auth service
    const user = this.authService.getStoredUser() || {};
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    this.userName = fullName || user.name || user.email || 'Utilisateur';

    // Load user's tenants
    this.tenantService.loadUserTenants().subscribe({
      next: (tenants) => {
        this.userTenants = tenants;
      },
      error: (error) => {
        console.error('Error loading tenants:', error);
      }
    });
  }

  navigateToCreateTenant(): void {
    this.router.navigate(['/tenant/create']);
  }

  navigateToJoinTenant(): void {
    this.router.navigate(['/tenant/join']);
  }

  navigateToMyRequests(): void {
    this.router.navigate(['/tenant/my-requests']);
  }

  navigateToHelp(): void {
    this.router.navigate(['/info/help']);
  }

  accessTenant(tenant: UserTenant): void {
    this.tenantService.setCurrentTenant(tenant);
    this.router.navigate(['/dashboard']);
  }
}
