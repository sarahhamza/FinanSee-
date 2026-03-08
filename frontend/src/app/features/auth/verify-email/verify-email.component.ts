import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="verify-container">
      <div class="verify-card">
        <div *ngIf="loading" class="loading">
          <div class="spinner"></div>
          <p>Vérification de votre email en cours...</p>
        </div>

        <div *ngIf="!loading && success" class="success">
          <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
          <h2>Email vérifié avec succès !</h2>
          <p class="message">{{ message }}</p>
          <p>Vous pouvez maintenant vous connecter à votre compte.</p>
          <button (click)="goToLogin()" class="btn-primary">Se connecter</button>
        </div>

        <div *ngIf="!loading && !success" class="error">
          <svg class="error-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="error-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="error-cross" fill="none" d="M16 16 36 36 M36 16 16 36"/>
          </svg>
          <h2>Erreur de vérification</h2>
          <p class="message error-text">{{ errorMessage }}</p>
          <p>Le lien de vérification est peut-être expiré ou invalide.</p>
          <button (click)="goToLogin()" class="btn-secondary">Retour à la connexion</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .verify-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem;
    }

    .verify-card {
      background: white;
      padding: 3rem 2rem;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      max-width: 500px;
      width: 100%;
      text-align: center;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .success, .error {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .checkmark {
      width: 80px;
      height: 80px;
      margin-bottom: 1rem;
    }

    .checkmark-circle {
      stroke-dasharray: 166;
      stroke-dashoffset: 166;
      stroke-width: 2;
      stroke: #4caf50;
      animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }

    .checkmark-check {
      transform-origin: 50% 50%;
      stroke-dasharray: 48;
      stroke-dashoffset: 48;
      stroke-width: 3;
      stroke: #4caf50;
      animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
    }

    @keyframes stroke {
      100% {
        stroke-dashoffset: 0;
      }
    }

    .error-icon {
      width: 80px;
      height: 80px;
      margin-bottom: 1rem;
    }

    .error-circle {
      stroke-dasharray: 166;
      stroke-dashoffset: 166;
      stroke-width: 2;
      stroke: #f44336;
      animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }

    .error-cross {
      stroke-dasharray: 48;
      stroke-dashoffset: 48;
      stroke-width: 3;
      stroke: #f44336;
      animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
    }

    h2 {
      color: #333;
      margin: 0;
      font-size: 1.75rem;
    }

    .message {
      color: #666;
      margin: 0.5rem 0;
      font-size: 1rem;
    }

    .error-text {
      color: #f44336;
      font-weight: 500;
    }

    p {
      color: #666;
      margin: 0.5rem 0;
    }

    .btn-primary, .btn-secondary {
      margin-top: 1.5rem;
      padding: 0.75rem 2rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      background: #d0d0d0;
    }
  `]
})
export class VerifyEmailComponent implements OnInit {
  loading = true;
  success = false;
  message = '';
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit() {
    const token = this.route.snapshot.queryParams['token'];
    
    if (!token) {
      this.loading = false;
      this.success = false;
      this.errorMessage = 'Token de vérification manquant';
      return;
    }

    this.verifyEmail(token);
  }

  verifyEmail(token: string) {
    this.http.get(`${environment.apiUrl}/auth/verify-email/${token}`)
      .subscribe({
        next: (response: any) => {
          this.loading = false;
          this.success = true;
          this.message = response.message || 'Votre email a été vérifié avec succès';
        },
        error: (error) => {
          this.loading = false;
          this.success = false;
          this.errorMessage = error.error?.error || 'Une erreur est survenue lors de la vérification';
        }
      });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
