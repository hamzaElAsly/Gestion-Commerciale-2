import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'clients',
    loadComponent: () => import('./components/clients/clients.component').then(m => m.ClientsComponent)
  },
  {
    path: 'produits',
    loadComponent: () => import('./components/produits/produits.component').then(m => m.ProduitsComponent)
  },
  {
    path: 'commandes',
    loadComponent: () => import('./components/commandes/commandes.component').then(m => m.CommandesComponent)
  },
  {
    path: 'commandes/nouvelle',
    loadComponent: () => import('./components/commandes/commandes.component').then(m => m.CommandesComponent)
  },
  {
    path: 'factures',
    loadComponent: () => import('./components/factures/factures.component').then(m => m.FacturesComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
