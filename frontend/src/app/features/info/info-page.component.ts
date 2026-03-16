import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

interface InfoPageContent {
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryRoute: string;
  secondaryLabel: string;
  secondaryRoute: string;
  panelTitle?: string;
  panelItems?: string[];
  assistantMode?: boolean;
}

@Component({
  selector: 'app-info-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="info-page">
      <section class="hero-card">
        <div class="hero-copy">
          <span class="eyebrow">{{ content.eyebrow }}</span>
          <h1>{{ content.title }}</h1>
          <p>{{ content.description }}</p>
          <div class="actions">
            <button class="btn-primary" (click)="goTo(content.primaryRoute)">{{ content.primaryLabel }}</button>
            <button class="btn-secondary" (click)="goTo(content.secondaryRoute)">{{ content.secondaryLabel }}</button>
          </div>
        </div>

        <div class="hero-panel">
          <div class="panel-pill">FinanSee AI</div>
          <h2>{{ content.panelTitle || 'Espace d information' }}</h2>
          <ul>
            <li *ngFor="let item of content.panelItems || defaultPanelItems">{{ item }}</li>
          </ul>
        </div>
      </section>

      <section class="assistant-actions" *ngIf="content.assistantMode">
        <article class="action-card">
          <h3>Cockpit risques</h3>
          <p>Lancer et consulter les analyses de risques financiers en temps reel.</p>
          <button class="btn-primary" (click)="goTo('/ai/alerts')">Ouvrir cockpit IA</button>
        </article>

        <article class="action-card">
          <h3>Anomalies factures</h3>
          <p>Executer l analyse IA des factures et visualiser les anomalies detectees.</p>
          <button class="btn-secondary" (click)="goTo('/invoices')">Ouvrir factures</button>
        </article>

        <article class="action-card">
          <h3>Suivi depenses</h3>
          <p>Surveiller les depenses inhabituelles et les signaux de derive budgetaire.</p>
          <button class="btn-secondary" (click)="goTo('/expenses')">Ouvrir depenses</button>
        </article>
      </section>
    </div>
  `,
  styles: [`
    .info-page {
      min-height: 100%;
      padding: 1rem 0 2rem;
    }

    .hero-card {
      display: grid;
      grid-template-columns: minmax(0, 1.3fr) minmax(280px, 0.9fr);
      gap: 1.5rem;
      background:
        radial-gradient(circle at top right, rgba(122, 169, 116, 0.18), transparent 34%),
        linear-gradient(135deg, #f7f4ef 0%, #ede7de 100%);
      border: 1px solid rgba(52, 48, 45, 0.08);
      border-radius: 28px;
      padding: 2rem;
      box-shadow: 0 20px 45px rgba(28, 27, 25, 0.08);
    }

    .hero-copy h1 {
      margin: 0 0 0.75rem;
      font-family: 'Instrument Serif', 'Georgia', serif;
      font-size: clamp(2.2rem, 4vw, 3.6rem);
      line-height: 0.98;
      color: #1e1b18;
    }

    .hero-copy p {
      margin: 0;
      max-width: 56ch;
      color: #5f5a53;
      font-size: 1rem;
      line-height: 1.7;
    }

    .eyebrow {
      display: inline-flex;
      margin-bottom: 1rem;
      padding: 0.4rem 0.8rem;
      border-radius: 999px;
      background: rgba(122, 169, 116, 0.14);
      color: #466342;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.85rem;
      margin-top: 1.5rem;
    }

    .btn-primary,
    .btn-secondary {
      min-height: 48px;
      padding: 0.8rem 1.2rem;
      border-radius: 14px;
      border: 1px solid transparent;
      cursor: pointer;
      font-size: 0.95rem;
      font-weight: 700;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }

    .btn-primary {
      background: linear-gradient(135deg, #325c3e 0%, #547d4a 100%);
      color: #fefdf9;
      box-shadow: 0 14px 24px rgba(50, 92, 62, 0.22);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.72);
      border-color: rgba(52, 48, 45, 0.14);
      color: #2a2623;
    }

    .btn-primary:hover,
    .btn-secondary:hover {
      transform: translateY(-1px);
    }

    .hero-panel {
      padding: 1.4rem;
      border-radius: 22px;
      background: #1f1c19;
      color: #f4efe7;
      border: 1px solid rgba(255, 255, 255, 0.06);
    }

    .panel-pill {
      display: inline-flex;
      margin-bottom: 1rem;
      padding: 0.35rem 0.7rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      color: #d7cbbe;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .hero-panel h2 {
      margin: 0 0 0.9rem;
      font-size: 1.2rem;
      font-weight: 700;
    }

    .hero-panel ul {
      margin: 0;
      padding-left: 1rem;
      color: #d7cbbe;
      line-height: 1.8;
    }

    .assistant-actions {
      margin-top: 1.5rem;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
    }

    .action-card {
      background: #fff;
      border: 1px solid rgba(52, 48, 45, 0.12);
      border-radius: 18px;
      padding: 1rem;
      box-shadow: 0 12px 24px rgba(28, 27, 25, 0.06);
    }

    .action-card h3 {
      margin: 0 0 0.55rem;
      font-size: 1.08rem;
      color: #1e1b18;
    }

    .action-card p {
      margin: 0 0 1rem;
      color: #5f5a53;
      line-height: 1.6;
      font-size: 0.92rem;
    }

    @media (max-width: 900px) {
      .hero-card {
        grid-template-columns: 1fr;
        padding: 1.4rem;
      }

      .assistant-actions {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class InfoPageComponent implements OnInit {
  content: InfoPageContent = this.buildContent('help');
  defaultPanelItems = [
    'Navigation claire vers les vues utiles',
    'Design harmonise avec la nouvelle palette',
    'Boutons sans impasse dans l interface',
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.content = this.buildContent(params.get('topic') ?? 'help');
    });
  }

  goTo(route: string): void {
    this.router.navigate([route]);
  }

  private buildContent(topic: string): InfoPageContent {
    const pages: Record<string, InfoPageContent> = {
      help: {
        eyebrow: 'Assistance',
        title: 'Besoin d aide pour naviguer ?',
        description: 'Retrouvez les ecrans clefs de l application, accedez a vos entreprises et revenez rapidement a votre espace de travail.',
        primaryLabel: 'Aller au tableau de bord',
        primaryRoute: '/dashboard',
        secondaryLabel: 'Retour a l accueil',
        secondaryRoute: '/home'
      },
      terms: {
        eyebrow: 'Cadre d utilisation',
        title: 'Conditions d utilisation',
        description: 'Cette section centralise les informations d usage du service. Vous pouvez poursuivre vers l inscription ou revenir a la connexion.',
        primaryLabel: 'Creer un compte',
        primaryRoute: '/register',
        secondaryLabel: 'Retour connexion',
        secondaryRoute: '/login'
      },
      privacy: {
        eyebrow: 'Protection des donnees',
        title: 'Politique de confidentialite',
        description: 'La plateforme isole les donnees par entreprise et s appuie sur une authentification securisee. Utilisez les actions ci-dessous pour continuer.',
        primaryLabel: 'Se connecter',
        primaryRoute: '/login',
        secondaryLabel: 'Creer un compte',
        secondaryRoute: '/register'
      },
      'google-login': {
        eyebrow: 'Authentification',
        title: 'Connexion Google bientot disponible',
        description: 'Le bouton est maintenant actif et vous redirige ici. En attendant l integration OAuth, utilisez la connexion standard pour acceder a l application.',
        primaryLabel: 'Connexion classique',
        primaryRoute: '/login',
        secondaryLabel: 'Creer un compte',
        secondaryRoute: '/register'
      },
      'apple-login': {
        eyebrow: 'Authentification',
        title: 'Connexion Apple bientot disponible',
        description: 'Le parcours est desormais explicite. Revenez a la connexion classique ou creez un compte avec l ecran standard.',
        primaryLabel: 'Connexion classique',
        primaryRoute: '/login',
        secondaryLabel: 'Creer un compte',
        secondaryRoute: '/register'
      },
      tasks: {
        eyebrow: 'Organisation',
        title: 'Module taches en cours de finalisation',
        description: 'Le bouton Taches est actif et vous redirige vers cet ecran. Continuez vers le tableau de bord ou les analyses pour suivre l activite.',
        primaryLabel: 'Aller au tableau de bord',
        primaryRoute: '/dashboard',
        secondaryLabel: 'Voir les analyses',
        secondaryRoute: '/reports'
      },
      'assistant-ia': {
        eyebrow: 'Intelligence artificielle',
        title: 'Assistant IA operationnel',
        description: 'Pilotez les analyses IA depuis un seul point: alertes de risques, anomalies de facturation et suivi des depenses sensibles.',
        primaryLabel: 'Ouvrir cockpit IA',
        primaryRoute: '/ai/alerts',
        secondaryLabel: 'Retour tableau de bord',
        secondaryRoute: '/dashboard',
        panelTitle: 'Espace IA actif',
        panelItems: [
          'Analyse de risques declenchable en un clic',
          'Anomalies factures disponibles dans le module Factures',
          'Parcours direct vers les ecrans IA sans blocage',
        ],
        assistantMode: true,
      }
    };

    return pages[topic] ?? pages['help'];
  }
}
