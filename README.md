# 🛒 Gestion Commerciale — Application Angular 19+

> Application web complète de gestion commerciale développée avec **Angular 19.2.19** (Standalone Components), **Bootstrap 5** et **TypeScript**. Projet pédagogique démontrant les concepts fondamentaux d'Angular.

---

## 📋 Table des matières

- [Aperçu](#-aperçu)
- [Fonctionnalités](#-fonctionnalités)
- [Architecture du projet](#-architecture-du-projet)
- [Concepts Angular démontrés](#-concepts-angular-démontrés)
- [Prérequis et installation](#-prérequis-et-installation)
- [Données de démonstration](#-données-de-démonstration)
- [Guide des modules](#-guide-des-modules)
- [Logique transactionnelle](#-logique-transactionnelle)
- [Technologies utilisées](#-technologies-utilisées)

---

## 🌟 Aperçu

Cette application simule un système de gestion commerciale permettant de gérer des **clients**, des **produits**, des **commandes** et des **factures**. Les données sont stockées en mémoire (pas de base de données) et les opérations sont simulées avec `setTimeout` pour reproduire le comportement asynchrone d'une vraie API REST.

**Aucune authentification requise** — l'application est accessible directement au démarrage.

---

## ✅ Fonctionnalités

### 📊 Dashboard
- Cartes statistiques : nombre de clients, produits, commandes, factures
- Chiffre d'affaires total en temps réel
- Accès rapide aux actions principales
- Rafraîchissement automatique toutes les 30 secondes

### 👥 Module Clients
- Liste paginée avec recherche en temps réel (nom, prénom, email)
- Ajout d'un client avec formulaire réactif validé
- Modification inline via modal
- Suppression avec confirmation
- Validation : email, téléphone marocain (06/07XXXXXXXX), champs obligatoires

### 📦 Module Produits
- Affichage en grille responsive (cartes)
- Filtres par statut de stock : Tous / Disponible / Stock bas / Épuisé
- Indicateur visuel coloré selon le niveau de stock (directive personnalisée)
- CRUD complet avec Reactive Forms et validation

### 🛒 Module Commandes
- Sélection d'un client
- Ajout de plusieurs produits avec quantités modifiables
- Calcul automatique du sous-total et du montant total
- Validation transactionnelle (vérification et déduction du stock)
- Génération automatique de la facture à la validation

### 🧾 Module Factures
- Historique complet des factures
- Détail de facture avec calcul TVA 20% et montant TTC
- Vue imprimable (bouton d'impression)
- Total TTC global affiché en en-tête

---

## 🗂 Architecture du projet

```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/          # Tableau de bord principal
│   │   │   ├── dashboard.component.ts
│   │   │   ├── dashboard.component.html
│   │   │   └── dashboard.component.css
│   │   ├── clients/            # Gestion des clients (CRUD)
│   │   │   ├── clients.component.ts
│   │   │   ├── clients.component.html
│   │   │   └── clients.component.css
│   │   ├── produits/           # Gestion des produits (CRUD)
│   │   │   ├── produits.component.ts
│   │   │   ├── produits.component.html
│   │   │   └── produits.component.css
│   │   ├── commandes/          # Gestion des commandes
│   │   │   ├── commandes.component.ts
│   │   │   ├── commandes.component.html
│   │   │   └── commandes.component.css
│   │   └── factures/           # Gestion des factures
│   │       ├── factures.component.ts
│   │       ├── factures.component.html
│   │       └── factures.component.css
│   │
│   ├── models/                 # Interfaces TypeScript
│   │   ├── client.ts
│   │   ├── produit.ts
│   │   ├── commande.ts         # + LigneCommande
│   │   └── facture.ts
│   │
│   ├── services/               # Logique métier et accès aux données
│   │   ├── client.service.ts
│   │   ├── produit.service.ts
│   │   ├── commande.service.ts
│   │   └── facture.service.ts
│   │
│   ├── directives/
│   │   └── stock-status.directive.ts  # Directive personnalisée
│   │
│   ├── app.component.ts        # Composant racine (layout)
│   ├── app.component.html      # Sidebar + Navbar + Router Outlet
│   ├── app.component.css
│   ├── app.config.ts           # Configuration Angular standalone
│   └── app.routes.ts           # Routage avec lazy loading
│
├── index.html                  # Bootstrap 5 + Bootstrap Icons via CDN
└── styles.css                  # Styles globaux
```

---

## 🎓 Concepts Angular démontrés

### 1. Angular Forms

**Template-driven Forms** — utilisé dans le module Commandes pour la sélection rapide de produits via `[(ngModel)]`.

**Reactive Forms** — utilisé dans les modules Clients et Produits avec `FormBuilder` et `Validators` :

```typescript
this.clientForm = this.fb.group({
  nom:       ['', [Validators.required, Validators.minLength(2)]],
  email:     ['', [Validators.required, Validators.email]],
  telephone: ['', [Validators.required, Validators.pattern(/^0[5-7]\d{8}$/)]],
});
```

### 2. Promises

Toutes les opérations CRUD retournent des `Promise` simulées avec `setTimeout` :

```typescript
getClients(): Promise<Client[]> {
  return new Promise(resolve => setTimeout(() => resolve([...this.clients]), 400));
}

async validerCommande(...): Promise<{ succes: boolean; message: string }> {
  // Vérification stock, déduction, génération facture
}
```

Chargement parallèle optimisé avec `Promise.all` :

```typescript
[this.clients, this.produits, this.commandes] = await Promise.all([
  this.clientService.getClients(),
  this.produitService.getProduits(),
  this.commandeService.getCommandes()
]);
```

### 3. Directives

**Directive structurelles intégrées** utilisées dans tous les templates :

| Directive | Usage |
|-----------|-------|
| `*ngFor` | Itération sur les listes (clients, produits, lignes de commande) |
| `*ngIf` | Affichage conditionnel (formulaires, alertes, spinners) |
| `[ngClass]` | Classes CSS dynamiques (badges de statut, validation) |
| `[ngStyle]` | Styles inline dynamiques (couleur selon le stock) |

**Directive personnalisée** `StockStatusDirective` — applique des classes CSS selon le niveau de stock :

```typescript
@Directive({ selector: '[appStockStatus]', standalone: true })
export class StockStatusDirective implements OnChanges {
  @Input('appStockStatus') quantiteStock: number = 0;
  @Input() seuilBas: number = 5;

  ngOnChanges(changes: SimpleChanges): void {
    this.appliquerStyle(); // stock-ok / stock-bas / stock-critique
  }
}
```

Utilisation dans le template :

```html
<div [appStockStatus]="produit.quantiteStock" [seuilBas]="5">...</div>
```

### 4. Lifecycle Hooks

| Hook | Composant | Rôle |
|------|-----------|------|
| `ngOnInit` | Tous les composants | Chargement initial des données via Promise |
| `ngOnChanges` | `StockStatusDirective` | Recalcul du style quand le stock change |
| `ngOnDestroy` | Dashboard, Clients, Produits, Commandes | Nettoyage des timers (`clearTimeout`, `clearInterval`) |

```typescript
ngOnInit(): void {
  this.chargerStats();
  // Rafraîchissement automatique
  this.refreshInterval = setInterval(() => this.chargerStats(), 30000);
}

ngOnDestroy(): void {
  // IMPORTANT : éviter les fuites mémoire
  if (this.refreshInterval) clearInterval(this.refreshInterval);
}
```

### 5. Standalone Components + Lazy Loading

Chaque composant est autonome (`standalone: true`) et chargé à la demande :

```typescript
// app.routes.ts
{
  path: 'clients',
  loadComponent: () =>
    import('./components/clients/clients.component')
    .then(m => m.ClientsComponent)
}
```

---

## 🚀 Prérequis et installation

### Prérequis

- **Node.js** 18.x ou supérieur
- **npm** 9.x ou supérieur
- **Angular CLI** 19.2.19

### Installation

```bash
# 1. Extraire l'archive
tar -xzf gestion-commerciale-angular.tar.gz
cd gestion-commerciale

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npx ng serve

# 4. Ouvrir dans le navigateur
# http://localhost:4200
```

### Build de production

```bash
npx ng build --configuration production
# Les fichiers sont générés dans dist/gestion-commerciale/
```

---

## 🗄 Données de démonstration

L'application se charge automatiquement avec des données de test :

| Entité | Quantité | Description |
|--------|----------|-------------|
| Clients | 10 | Clients marocains avec coordonnées réalistes |
| Produits | 20 | Matériel informatique et bureautique |
| Commandes | 10 | Commandes validées sur les 30 derniers jours |
| Factures | 10 | Générées automatiquement depuis les commandes |

---

## 📖 Guide des modules

### Ajouter un client

1. Aller dans **Clients** via la sidebar
2. Cliquer sur **Nouveau Client**
3. Remplir le formulaire (tous les champs sont obligatoires)
4. Cliquer sur **Ajouter**

### Créer une commande

1. Aller dans **Commandes**
2. Cliquer sur **Nouvelle Commande**
3. Sélectionner un client dans la liste déroulante
4. Choisir un produit et une quantité, cliquer sur **Ajouter**
5. Répéter pour chaque produit souhaité
6. Cliquer sur **Valider la Commande**

> La facture correspondante est générée automatiquement et visible dans le module **Factures**.

### Consulter une facture

1. Aller dans **Factures**
2. Cliquer sur **Détail** sur la ligne souhaitée
3. Utiliser le bouton **Imprimer** pour l'impression

---

## 💱 Logique transactionnelle

Lors de la validation d'une commande, le système exécute séquentiellement :

```
1. Vérification du stock pour chaque produit
        ↓ stock insuffisant
   → Transaction annulée + message d'erreur
        ↓ stock suffisant
2. Déduction des quantités vendues
        ↓
3. Enregistrement de la commande (statut: validée)
        ↓
4. Génération automatique de la facture avec TVA 20%
```

Calcul des montants :

```
Montant HT  = somme des (quantité × prix unitaire)
TVA         = Montant HT × 20%
Montant TTC = Montant HT + TVA
```

---

## 🛠 Technologies utilisées

| Technologie | Version | Rôle |
|-------------|---------|------|
| Angular | 19+ | Framework principal (Standalone API) |
| TypeScript | 5.x | Typage statique |
| Bootstrap | 5.3 | Interface utilisateur responsive |
| Bootstrap Icons | 1.11 | Icônes vectorielles |
| RxJS | 7.x | Gestion des événements (routage) |

---

## 📝 Modèles TypeScript

```typescript
interface Client {
  id: number; nom: string; prenom: string;
  email: string; telephone: string; adresse: string;
}

interface Produit {
  id: number; nom: string; description: string;
  prix: number; quantiteStock: number;
}

interface LigneCommande {
  produit: Produit; quantite: number;
  prixUnitaire: number; sousTotal: number;
}

interface Commande {
  id: number; numeroCommande: string; dateCommande: Date;
  client: Client; lignes: LigneCommande[];
  montantTotal: number; statut: 'en_cours' | 'validee' | 'annulee';
}

interface Facture {
  id: number; numeroFacture: string; dateFacture: Date;
  client: Client; lignes: LigneCommande[];
  montantHT: number; tva: number; montantTTC: number;
  commandeId: number;
}
```

---

*Projet réalisé à des fins pédagogiques — Angular 19+ · Bootstrap 5 · TypeScript*