import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TenantService } from '../../services/tenant.service';
import { AuthService } from '../../services/auth.service';
import { RolePermissionsService, MenuItem, MenuPermissions } from '../../services/role-permissions.service';
import { UserTenant } from '../../models/tenant.models';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit {
  isSidebarCollapsed = false;
  showUserMenu = false;
  showTenantMenu = false;
  showNotifications = false;
  
  currentTenant: UserTenant | null = null;
  userTenants: UserTenant[] = [];
  
  userName = '';
  userEmail = '';
  userInitials = '';

voiceEnabled = true;
speech = window.speechSynthesis;
lastSpokenText = '';
  
  pendingCount = 0;
  receivedCount = 0;
  notificationCount = 3;
  
  isBusinessOwner = false;
  
  // Menu system
  menuItems: MenuItem[] = [];
  permissions: MenuPermissions | null = null;
  currentRole: string | null = null;

  constructor(
    private tenantService: TenantService,
    private authService: AuthService,
    private rolePermissionsService: RolePermissionsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadTenants();
    this.initVoiceHover();
    
    // Subscribe to current tenant changes
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
      this.checkUserRole();
      this.loadRequestCounts();
      this.updateMenu();
    });

    // Subscribe to user tenants changes
    this.tenantService.userTenants$.subscribe(tenants => {
      this.userTenants = tenants;
      this.updateMenu();
    });
  }

  loadUserInfo(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.userName = `${user.firstName} ${user.lastName}`;
    this.userEmail = user.email;
    this.userInitials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  }

  loadTenants(): void {
    this.tenantService.loadUserTenants().subscribe({
      next: (tenants) => {
        console.log('Tenants loaded and currentTenantId set in localStorage');
      },
      error: (error) => {
        console.error('Error loading tenants:', error);
      }
    });
  }

  checkUserRole(): void {
    if (this.currentTenant) {
      this.currentRole = this.currentTenant.roleName;
      this.isBusinessOwner = this.currentTenant.roleName === 'Business Owner';
    } else {
      this.currentRole = null;
      this.isBusinessOwner = false;
    }
  }

  updateMenu(): void {
    const hasTenant = this.currentTenant !== null;
    
    // Get permissions based on current role
    this.permissions = this.rolePermissionsService.getPermissions(
      this.currentRole,
      hasTenant
    );
    
    // Build menu items
    this.menuItems = this.rolePermissionsService.buildMenu(
      this.permissions,
      this.pendingCount,
      this.receivedCount
    );
  }

  loadRequestCounts(): void {
    // Charger les demandes envoyées par l'utilisateur (mes demandes)
    this.tenantService.getMyJoinRequests().subscribe({
      next: (requests) => {
        this.pendingCount = requests.filter(r => r.status === 'pending').length;
        this.updateMenu();
      },
      error: (error) => {
        console.error('Error loading my requests:', error);
        this.pendingCount = 0;
      }
    });

    // Charger les demandes reçues si Business Owner
    if (this.currentTenant && this.isBusinessOwner) {
      this.tenantService.getTenantJoinRequests(this.currentTenant.tenantId, 'pending').subscribe({
        next: (requests) => {
          this.receivedCount = requests.length;
          this.updateMenu();
        },
        error: (error) => {
          console.error('Error loading received requests:', error);
          this.receivedCount = 0;
        }
      });
    } else {
      this.receivedCount = 0;
    }
  }

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showTenantMenu = false;
  }

  toggleTenantMenu(): void {
    this.showTenantMenu = !this.showTenantMenu;
    this.showUserMenu = false;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }

  switchTenant(tenant: UserTenant, event: Event): void {
    event.preventDefault();
    this.tenantService.setCurrentTenant(tenant);
    this.showTenantMenu = false;
    this.router.navigate(['/dashboard']);
  }

  logout(event: Event): void {
    event.preventDefault();
    // Nettoyer les données de tenant
    this.tenantService.clearTenantData();
    // Nettoyer l'authentification
    this.authService.logout();
    // Rediriger vers login
    this.router.navigate(['/login']);
  }
 toggleVoice(): void {
  this.voiceEnabled = !this.voiceEnabled;

  if (!this.voiceEnabled) {
    this.speech.cancel();
  } else {
    this.speak('Lecture activée');
  }
}

speak(text: string): void {
  if (!this.voiceEnabled) return;

  this.speech.cancel(); // stop ancien

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = 'fr-FR';
  utterance.rate = 1;
  utterance.pitch = 1;

  this.speech.speak(utterance);
}

initVoiceHover(): void {
  document.addEventListener('mouseover', (event: any) => {
    if (!this.voiceEnabled) return;

    const element = event.target as HTMLElement;

    if (!element) return;

    // récupérer texte
    let text = element.innerText || element.getAttribute('aria-label') || '';

    text = text.trim();

    // ignorer si vide ou trop court
    if (!text || text.length < 2) return;

    // éviter répétition
    if (text === this.lastSpokenText) return;

    this.lastSpokenText = text;

    this.speak(text);
  });
}
}
