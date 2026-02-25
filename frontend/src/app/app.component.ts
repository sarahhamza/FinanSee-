import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="app-container">
      <header class="app-header">
        <div class="logo">
          <h1>🚀 Swiver IA</h1>
          <p>Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      </header>

      <main class="app-main">
        <router-outlet></router-outlet>
        
        <div class="welcome-section">
          <h2>Sprint 1 - Fondations</h2>
          <p>Le scaffolding du frontend est prêt. Les composants d'authentification et de gestion seront implémentés dans les prochaines étapes.</p>
          
          <div class="features">
            <div class="feature-card">
              <h3>✅ US-001 : Inscription</h3>
              <p>Formulaire d'inscription à implémenter</p>
            </div>
            <div class="feature-card">
              <h3>✅ US-002 : Connexion</h3>
              <p>Authentification JWT à implémenter</p>
            </div>
            <div class="feature-card">
              <h3>✅ US-003 : Réinitialisation</h3>
              <p>Mot de passe oublié à implémenter</p>
            </div>
            <div class="feature-card">
              <h3>✅ US-004-008 : Multi-tenant & RBAC</h3>
              <p>Gestion utilisateurs et rôles à implémenter</p>
            </div>
          </div>

          <div class="tech-stack">
            <h3>🛠️ Stack Technique</h3>
            <ul>
              <li>Angular 17 (standalone components)</li>
              <li>TypeScript 5</li>
              <li>Angular Material (UI)</li>
              <li>RxJS (reactive programming)</li>
            </ul>
          </div>
        </div>
      </main>

      <footer class="app-footer">
        <p>Swiver IA © 2026 - Sprint 1 en cours de développement</p>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      font-family: 'Roboto', sans-serif;
    }

    .app-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem;
      text-align: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .logo h1 {
      margin: 0;
      font-size: 2.5rem;
    }

    .logo p {
      margin: 0.5rem 0 0;
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .app-main {
      flex: 1;
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
    }

    .welcome-section {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .welcome-section h2 {
      color: #667eea;
      margin-top: 0;
    }

    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin: 2rem 0;
    }

    .feature-card {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }

    .feature-card h3 {
      margin-top: 0;
      color: #333;
      font-size: 1rem;
    }

    .feature-card p {
      margin: 0.5rem 0 0;
      color: #666;
      font-size: 0.9rem;
    }

    .tech-stack {
      background: #e8eaf6;
      padding: 1.5rem;
      border-radius: 8px;
      margin-top: 2rem;
    }

    .tech-stack h3 {
      margin-top: 0;
      color: #333;
    }

    .tech-stack ul {
      margin: 0.5rem 0 0;
      padding-left: 1.5rem;
    }

    .tech-stack li {
      margin: 0.5rem 0;
      color: #555;
    }

    .app-footer {
      background: #333;
      color: white;
      padding: 1rem;
      text-align: center;
    }

    .app-footer p {
      margin: 0;
    }
  `]
})
export class AppComponent {
  title = 'swiver-ia-frontend';
}
