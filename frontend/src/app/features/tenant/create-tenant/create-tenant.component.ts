import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TenantService } from '../../../core/services/tenant.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-create-tenant',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-tenant.component.html',
  styleUrls: ['./create-tenant.component.scss']
})
export class CreateTenantComponent implements OnInit {
  createForm: FormGroup;
  loading = false;
  errorMessage = '';
  logoPreview: string | null = null;
  logoFile: File | null = null;

  constructor(
    private fb: FormBuilder,
    private tenantService: TenantService,
    private authService: AuthService,
    private router: Router
  ) {
    this.createForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
siret: ['', [Validators.required, Validators.pattern(/^[\d\s]{14,18}$/)]],      address: ['', Validators.required],
      city: ['', Validators.required],
      postalCode: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
      phone: ['', [Validators.pattern(/^\d{8}$/)]],      email: ['', [Validators.email]]
    });
  }

  ngOnInit(): void {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      alert('Vous devez être connecté pour créer une entreprise');
      this.router.navigate(['/login']);
    }
  }

  formatSiret(): void {
    const siretControl = this.createForm.get('siret');
    if (siretControl) {
      let value = siretControl.value.replace(/\D/g, '');
      if (value.length > 15) {
        value = value.substring(0, 14);
      }
      let formatted = '';
      for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 3 === 0) {
          formatted += ' ';
        }
        formatted += value[i];
      }
      siretControl.setValue(formatted, { emitEvent: false });
    }
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.errorMessage = 'Veuillez sélectionner une image valide';
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'L\'image ne doit pas dépasser 5 Mo';
        return;
      }

      this.logoFile = file;
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        this.logoPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
      
      this.errorMessage = '';
    }
  }

  removeLogo(): void {
    this.logoFile = null;
    this.logoPreview = null;
  }

  createTenant(): void {
    if (this.createForm.invalid) {
      Object.keys(this.createForm.controls).forEach(key => {
        this.createForm.get(key)?.markAsTouched();
      });
      return;
    }

    // Rendre le logo optionnel temporairement
    // if (!this.logoFile) {
    //   this.errorMessage = 'Le logo de l\'entreprise est obligatoire';
    //   return;
    // }

    this.loading = true;
    this.errorMessage = '';

    const formValue = this.createForm.value;
    
    // Clean SIRET
    const cleanedSiret = formValue.siret.replace(/\s/g, '');
    
    // Combiner address, city et postalCode
    const fullAddress = `${formValue.address}, ${formValue.postalCode} ${formValue.city}`;
    
    // Envoyer en JSON pour l'instant (sans logo)
    const tenantData = {
      name: formValue.name,
      siret: cleanedSiret,
      address: fullAddress,
      phone: formValue.phone || undefined,
      email: formValue.email || undefined
    };

    this.tenantService.createTenant(tenantData).subscribe({
      next: (tenant) => {
        // Success! Navigate to dashboard
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Error creating tenant:', error);
        if (error.status === 401) {
          this.errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.errorMessage = error.error?.error || 'Une erreur est survenue lors de la création';
        }
        this.loading = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/home']);
  }
}
