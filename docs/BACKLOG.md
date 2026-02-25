# Backlog Produit - Swiver IA

## 🎯 Vision Produit

Swiver IA est la première plateforme de gestion d'entreprise proactive, combinant facturation, comptabilité et intelligence artificielle pour anticiper les risques financiers.

---

## 📋 Sprint 1 - Fondations (2 semaines) ✅ EN COURS

**Objectif** : Infrastructure de base (auth, multi-tenant, RBAC)

| ID | User Story | Priorité | Points | Statut |
|----|------------|----------|--------|--------|
| US-001 | Inscription utilisateur | Must | 3 | 📝 À faire |
| US-002 | Connexion sécurisée | Must | 2 | 📝 À faire |
| US-003 | Réinitialisation mot de passe | Must | 2 | 📝 À faire |
| US-004 | Création tenant (entreprise) | Must | 5 | 📝 À faire |
| US-005 | Configuration entreprise | Should | 3 | 📝 À faire |
| US-006 | Invitation membres | Must | 3 | 📝 À faire |
| US-007 | Attribution des rôles (RBAC) | Must | 5 | 📝 À faire |
| US-008 | Acceptation invitation | Must | 2 | 📝 À faire |
| US-009 | Historisation automatique (préparation IA) | Must | 5 | 📝 À faire |

**Total** : 30 points

---

## 📋 Sprint 2 - Clients & Facturation + IA Anomalies (2 semaines)

**Objectif** : Base facturation + première IA (détection anomalies factures)

| ID | User Story | Priorité | Points | Statut |
|----|------------|----------|--------|--------|
| US-010 | CRUD Clients (liste, création, modification) | Must | 5 | 📅 Planifié |
| US-011 | Fiche client détaillée (coordonnées, historique) | Should | 3 | 📅 Planifié |
| US-012 | Recherche et filtrage clients | Should | 2 | 📅 Planifié |
| US-013 | Création facture simple (ligne, montant, TVA) | Must | 5 | 📅 Planifié |
| US-014 | Liste des factures avec statuts (brouillon, envoyée, payée) | Must | 3 | 📅 Planifié |
| US-015 | Calcul automatique TVA et totaux | Must | 2 | 📅 Planifié |
| US-016 | **IA - Détection anomalie montant facture (+300% vs moyenne)** | Must | 5 | 📅 Planifié |
| US-017 | **IA - Alerte facture anormale dans dashboard** | Must | 3 | 📅 Planifié |
| US-018 | Historique des factures par client | Should | 2 | 📅 Planifié |

**Total** : 30 points

---

## 📋 Sprint 3 - Facturation avancée + IA (2 semaines)

**Objectif** : PDF, emails, devis, anomalies avancées

| ID | User Story | Priorité | Points | Statut |
|----|------------|----------|--------|--------|
| US-019 | Génération PDF facture (template) | Must | 5 | 📅 Planifié |
| US-020 | Envoi facture par email | Must | 3 | 📅 Planifié |
| US-021 | Création devis | Must | 5 | 📅 Planifié |
| US-022 | Conversion devis → facture | Must | 3 | 📅 Planifié |
| US-023 | Numérotation automatique factures/devis | Must | 2 | 📅 Planifié |
| US-024 | Gestion des paiements partiels | Should | 3 | 📅 Planifié |
| US-025 | **IA - Détection doublons factures (même montant/date)** | Should | 3 | 📅 Planifié |
| US-026 | **IA - Analyse variation par client (alerte si écart > 200%)** | Should | 3 | 📅 Planifié |
| US-027 | Export CSV factures | Should | 2 | 📅 Planifié |
| US-028 | Personnalisation template PDF (logo, couleurs) | Could | 1 | 📅 Planifié |

**Total** : 30 points

---

## 📋 Sprint 4 - Dépenses & Reporting + IA (2 semaines)

**Objectif** : Gestion dépenses, KPIs, anomalies dépenses

| ID | User Story | Priorité | Points | Statut |
|----|------------|----------|--------|--------|
| US-029 | Saisie dépense (montant, catégorie, date, reçu) | Must | 5 | 📅 Planifié |
| US-030 | Upload reçu (photo/PDF) | Must | 3 | 📅 Planifié |
| US-031 | Catégorisation des dépenses (transport, repas, etc.) | Must | 3 | 📅 Planifié |
| US-032 | Workflow d'approbation dépenses (Member → Accountant) | Should | 5 | 📅 Planifié |
| US-033 | Dashboard KPIs (CA, marge, dépenses, trésorerie) | Must | 5 | 📅 Planifié |
| US-034 | Graphiques d'évolution (CA mensuel, dépenses par catégorie) | Should | 3 | 📅 Planifié |
| US-035 | **IA - Détection dépenses hors norme (> 3x écart-type)** | Must | 3 | 📅 Planifié |
| US-036 | **IA - Alerte dépenses anormales par catégorie** | Must | 2 | 📅 Planifié |
| US-037 | Export compte de résultat (CSV/PDF) | Should | 1 | 📅 Planifié |

**Total** : 30 points

---

## 📋 Sprint 5 - IA Risques financiers (2 semaines)

**Objectif** : Modèles prédictifs (trésorerie, retards, faillite)

| ID | User Story | Priorité | Points | Statut |
|----|------------|----------|--------|--------|
| US-038 | **IA - Prévision trésorerie à 30/60/90 jours** | Must | 8 | 📅 Planifié |
| US-039 | **IA - Score de risque retard client (0-100)** | Must | 8 | 📅 Planifié |
| US-040 | **IA - Détection risque baisse rentabilité** | Must | 5 | 📅 Planifié |
| US-041 | **IA - Score de risque faillite (Altman Z-Score)** | Should | 5 | 📅 Planifié |
| US-042 | **IA - Modèle de recommandation (actions à entreprendre)** | Should | 3 | 📅 Planifié |
| US-043 | API Python pour inférence IA (Flask/FastAPI) | Must | 1 | 📅 Planifié |

**Total** : 30 points

---

## 📋 Sprint 6 - Dashboard IA & Finalisation (2 semaines)

**Objectif** : Interface visuelle IA, Risk Dashboard, finalisation

| ID | User Story | Priorité | Points | Statut |
|----|------------|----------|--------|--------|
| US-044 | **Dashboard Risques - Vue consolidée (Risk Score global)** | Must | 5 | 📅 Planifié |
| US-045 | **Dashboard Risques - Liste alertes actives triées par criticité** | Must | 5 | 📅 Planifié |
| US-046 | **Dashboard Risques - Graphiques prévisions trésorerie** | Must | 3 | 📅 Planifié |
| US-047 | **Dashboard Risques - Détails par risque (factures, clients concernés)** | Should | 3 | 📅 Planifié |
| US-048 | Notifications push/email pour alertes critiques | Should | 3 | 📅 Planifié |
| US-049 | Paramétrage seuils d'alerte personnalisés | Should | 2 | 📅 Planifié |
| US-050 | Page d'aide et documentation utilisateur | Should | 2 | 📅 Planifié |
| US-051 | Tests de charge (performance, scalabilité) | Must | 3 | 📅 Planifié |
| US-052 | Déploiement production (Docker + CI/CD) | Must | 3 | 📅 Planifié |
| US-053 | Formation utilisateurs et documentation technique | Should | 1 | 📅 Planifié |

**Total** : 30 points

---

## 🎨 Backlog Futur (Post-Sprint 6)

### Fonctionnalités métier supplémentaires
- [ ] Relances automatiques clients (email)
- [ ] Gestion des avoirs et remboursements
- [ ] Multi-devises (EUR, USD, GBP)
- [ ] Synchronisation bancaire (API bancaires)
- [ ] Portail client externe (consultation factures)
- [ ] Gestion des stocks (pour produits)
- [ ] Gestion des projets/missions
- [ ] Timesheet / suivi du temps
- [ ] Contrats récurrents (abonnements)

### IA avancée
- [ ] IA - Prédiction churn clients (risque de perte)
- [ ] IA - Analyse saisonnalité (tendances CA)
- [ ] IA - Recommandation de prix optimal
- [ ] IA - OCR intelligent pour scan factures
- [ ] IA - Chatbot assistant comptable

### Intégrations
- [ ] API publique (REST + webhooks)
- [ ] Intégration Stripe/PayPal (paiements en ligne)
- [ ] Export comptable (FEC, écritures)
- [ ] Synchronisation calendrier (Google/Outlook)
- [ ] Intégration CRM (Salesforce, HubSpot)

### Technique
- [ ] Application mobile (React Native / Flutter)
- [ ] Mode hors ligne (PWA)
- [ ] Traduction multilingue (i18n)
- [ ] Thème sombre
- [ ] Accessibilité WCAG 2.1 AA

---

## 📊 Priorisation (Méthode MoSCoW)

### Must Have (Indispensables)
- Authentication & RBAC
- Multi-tenant
- Clients & Facturation
- Dépenses
- Reporting de base
- IA Anomalies (factures, dépenses)
- IA Risques (trésorerie, retard clients)
- Dashboard Risques

### Should Have (Importantes)
- PDF & Emails factures
- Devis
- Workflow approbation dépenses
- Graphiques avancés
- Notifications alertes
- Seuils personnalisables

### Could Have (Souhaitables)
- Multi-devises
- Portail client
- Intégrations bancaires
- Chatbot IA

### Won't Have (Hors scope)
- Application mobile native (v1)
- Gestion paie
- CRM intégré

---

## 🔄 Critères de priorisation

1. **Valeur métier** : Impact sur l'utilisateur final
2. **Dépendances techniques** : Pré-requis obligatoires
3. **Complexité** : Effort de développement
4. **Risque** : Incertitude technique
5. **Proposition unique** : Différenciation IA

**Focus v1** : Livrer une plateforme fonctionnelle avec la brique IA différenciante (anomalies + risques prédictifs).

---

## 📈 Vélocité de l'équipe (à ajuster)

- **Sprint 1** : 30 points (estimation)
- **Sprint 2** : À mesurer
- **Sprint 3** : À mesurer
- **Sprint 4** : À mesurer
- **Sprint 5** : À mesurer
- **Sprint 6** : À mesurer

**Vélocité moyenne cible** : ~30 points/sprint

---

## 📅 Échéancier global

| Sprint | Dates | Focus | Livrable |
|--------|-------|-------|----------|
| Sprint 1 | S1-S2 | Fondations | Auth + Multi-tenant + RBAC |
| Sprint 2 | S3-S4 | Métier + IA v1 | Clients + Factures + Anomalies |
| Sprint 3 | S5-S6 | Facturation++ | PDF, Emails, Devis |
| Sprint 4 | S7-S8 | Dépenses + KPIs | Reporting + Anomalies dépenses |
| Sprint 5 | S9-S10 | IA Prédictive | Modèles risques financiers |
| Sprint 6 | S11-S12 | Finalisation | Risk Dashboard + Prod |

**Durée totale** : 12 semaines (3 mois)

---

## ✅ Définition de "Prêt" (DoR - Definition of Ready)

Une User Story est prête à être développée si :
- [ ] Critères d'acceptation clairement définis
- [ ] Valeur métier comprise par l'équipe
- [ ] Estimée en story points
- [ ] Dépendances identifiées
- [ ] Maquettes/wireframes disponibles (si UI)
- [ ] Critères de test définis

## ✅ Définition de "Fini" (DoD - Definition of Done)

Une User Story est terminée si :
- [ ] Code développé et testé (unitaires + intégration)
- [ ] Coverage tests ≥ 70%
- [ ] Code review effectuée et approuvée
- [ ] Documentation technique à jour
- [ ] Migration BDD testée
- [ ] Déployé en environnement de dev
- [ ] Démonstration fonctionnelle validée par PO
- [ ] Aucun bug bloquant

---

**Product Owner** : Chef de projet  
**Dernière mise à jour** : Sprint 1 - Février 2026
