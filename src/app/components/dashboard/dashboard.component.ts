import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ClientService } from '../../services/client.service';
import { ProduitService } from '../../services/produit.service';
import { CommandeService } from '../../services/commande.service';
import { FactureService } from '../../services/facture.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {

  stats = {
    nbClients: 0,
    nbProduits: 0,
    nbCommandes: 0,
    nbFactures: 0,
    chiffreAffaires: 0
  };

  chargement = true;
  private refreshInterval: any;

  constructor(
    private clientService: ClientService,
    private produitService: ProduitService,
    private commandeService: CommandeService,
    private factureService: FactureService
  ) {}

  /* ngOnInit : exécuté après l'initialisation du composant. */
  ngOnInit(): void {
    this.chargerStats();
    this.refreshInterval = setInterval(() => this.chargerStats(), 30000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) { clearInterval(this.refreshInterval); }
  }

  async chargerStats(): Promise<void> {
    this.chargement = true;
    try {
      // Chargement parallèle avec Promise.all pour optimiser les performances
      await Promise.all([
        this.clientService.getClients(),
        this.produitService.getProduits(),
        this.commandeService.getCommandes(),
        this.factureService.getFactures()
      ]);

      this.stats = {
        nbClients: this.clientService.getCount(),
        nbProduits: this.produitService.getCount(),
        nbCommandes: this.commandeService.getCount(),
        nbFactures: this.factureService.getCount(),
        chiffreAffaires: this.commandeService.getChiffreAffaires()
      };
    } finally { this.chargement = false; }
  }
}
