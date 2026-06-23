import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Client } from '../../models/client';
import { Produit } from '../../models/produit';
import { Commande, LigneCommande } from '../../models/commande';
import { ClientService } from '../../services/client.service';
import { ProduitService } from '../../services/produit.service';
import { CommandeService } from '../../services/commande.service';

@Component({
  selector: 'app-commandes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './commandes.component.html',
  styleUrls: ['./commandes.component.css']
})
export class CommandesComponent implements OnInit, OnDestroy {

  // --- Données ---
  commandes: Commande[] = [];
  clients: Client[] = [];
  produits: Produit[] = [];

  // --- Formulaire nouvelle commande ---
  afficherFormulaire = false;
  clientSelectionne: Client | null = null;
  lignes: LigneCommande[] = [];
  produitSelectionneId: number | null = null;
  quantiteAjout = 1;
  montantTotal = 0;

  // --- État ---
  chargement = true;
  traitement = false;
  messageAlerte: { type: string; texte: string } | null = null;
  private alerteTimeout: any;

  constructor(
    private clientService: ClientService,
    private produitService: ProduitService,
    private commandeService: CommandeService
  ) {}

  /**
   * ngOnInit : chargement parallèle des clients, produits et commandes via Promise.all
   */
  ngOnInit(): void {
    this.chargerDonnees();
  }

  ngOnDestroy(): void {
    if (this.alerteTimeout) clearTimeout(this.alerteTimeout);
  }

  async chargerDonnees(): Promise<void> {
    this.chargement = true;
    try {
      [this.clients, this.produits, this.commandes] = await Promise.all([
        this.clientService.getClients(),
        this.produitService.getProduits(),
        this.commandeService.getCommandes()
      ]);
    } finally {
      this.chargement = false;
    }
  }

  ouvrirFormulaire(): void {
    this.afficherFormulaire = true;
    this.clientSelectionne = null;
    this.lignes = [];
    this.montantTotal = 0;
    this.produitSelectionneId = null;
    this.quantiteAjout = 1;
  }

  fermerFormulaire(): void {
    this.afficherFormulaire = false;
  }

  selectionnerClient(id: number): void {
    this.clientSelectionne = this.clients.find(c => c.id === +id) || null;
  }

  ajouterLigne(): void {
    if (!this.produitSelectionneId) return;
    const produit = this.produits.find(p => p.id === +this.produitSelectionneId!);
    if (!produit) return;

    // Vérifier si le produit est déjà dans la commande
    const ligneExistante = this.lignes.find(l => l.produit.id === produit.id);
    if (ligneExistante) {
      ligneExistante.quantite += this.quantiteAjout;
      ligneExistante.sousTotal = ligneExistante.quantite * ligneExistante.prixUnitaire;
    } else {
      this.lignes.push({
        produit,
        quantite: this.quantiteAjout,
        prixUnitaire: produit.prix,
        sousTotal: produit.prix * this.quantiteAjout
      });
    }
    this.recalculerTotal();
    this.produitSelectionneId = null;
    this.quantiteAjout = 1;
  }

  modifierQuantite(ligne: LigneCommande, nouvelleQuantite: number): void {
    if (nouvelleQuantite <= 0) {
      this.supprimerLigne(ligne);
      return;
    }
    ligne.quantite = nouvelleQuantite;
    ligne.sousTotal = ligne.quantite * ligne.prixUnitaire;
    this.recalculerTotal();
  }

  supprimerLigne(ligne: LigneCommande): void {
    this.lignes = this.lignes.filter(l => l.produit.id !== ligne.produit.id);
    this.recalculerTotal();
  }

  recalculerTotal(): void {
    this.montantTotal = this.lignes.reduce((sum, l) => sum + l.sousTotal, 0);
  }

  /**
   * Valide la commande en appelant le service avec la logique transactionnelle.
   * Gère les cas d'erreur (stock insuffisant) et de succès.
   */
  async validerCommande(): Promise<void> {
    if (!this.clientSelectionne || this.lignes.length === 0) {
      this.afficherMessage('danger', 'Veuillez sélectionner un client et ajouter au moins un produit.');
      return;
    }

    this.traitement = true;
    try {
      const resultat = await this.commandeService.validerCommande({
        dateCommande: new Date(),
        client: this.clientSelectionne,
        lignes: [...this.lignes],
        montantTotal: this.montantTotal
      });

      if (resultat.succes) {
        this.afficherMessage('success', `✓ Commande ${resultat.commande?.numeroCommande} validée ! Facture générée automatiquement.`);
        await this.chargerDonnees();
        this.fermerFormulaire();
      } else {
        this.afficherMessage('danger', `⚠ Transaction annulée : ${resultat.message}`);
      }
    } finally {
      this.traitement = false;
    }
  }

  async supprimerCommande(commande: Commande): Promise<void> {
    if (!confirm(`Supprimer la commande ${commande.numeroCommande} ?`)) return;
    await this.commandeService.deleteCommande(commande.id);
    this.afficherMessage('warning', `Commande ${commande.numeroCommande} supprimée.`);
    await this.chargerDonnees();
  }

  afficherMessage(type: string, texte: string): void {
    this.messageAlerte = { type, texte };
    if (this.alerteTimeout) clearTimeout(this.alerteTimeout);
    this.alerteTimeout = setTimeout(() => this.messageAlerte = null, 6000);
  }
}
