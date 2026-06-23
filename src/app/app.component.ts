import { Component } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  titre = 'Gestion Commerciale';
  sidebarOpen = true;

  navItems = [
    { path: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { path: '/clients',   icon: 'bi-people-fill',   label: 'Clients' },
    { path: '/produits',  icon: 'bi-box-seam-fill',  label: 'Produits' },
    { path: '/commandes', icon: 'bi-cart-fill',       label: 'Commandes' },
    { path: '/factures',  icon: 'bi-receipt',         label: 'Factures' }
  ];
}
