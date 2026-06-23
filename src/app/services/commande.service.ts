import { Injectable } from '@angular/core';
import { Commande, LigneCommande } from '../models/commande';
import { ClientService } from './client.service';
import { ProduitService } from './produit.service';
import { FactureService } from './facture.service';

@Injectable({ providedIn: 'root' })
export class CommandeService {

  private commandes: Commande[] = [];
  private nextId = 1;

  constructor(
    private clientService: ClientService,
    private produitService: ProduitService,
    private factureService: FactureService
  ) {
    this.initialiserDonnees();
  }

  private simulerDelai<T>(valeur: T, ms = 400): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(valeur), ms));
  }

  private initialiserDonnees() {
    const clients = [
      { id: 1, nom: 'El Alaoui', prenom: 'Mohammed', email: 'mohammed.elalaoui@email.ma', telephone: '0661234567', adresse: 'Av. Hassan II, Casablanca' },
      { id: 2, nom: 'Benali', prenom: 'Fatima', email: 'fatima.benali@email.ma', telephone: '0662345678', adresse: 'Rue Allal Ben Abdellah, Rabat' },
      { id: 3, nom: 'Tazi', prenom: 'Youssef', email: 'youssef.tazi@email.ma', telephone: '0663456789', adresse: 'Bd Mohammed V, Marrakech' },
    ];
    const produits = this.produitService.getProduitsDirect();

    for (let i = 0; i < 10; i++) {
      const client = clients[i % clients.length];
      const date = new Date();
      date.setDate(date.getDate() - (i * 3));
      const p1 = produits[i * 2 % produits.length];
      const p2 = produits[(i * 2 + 1) % produits.length];
      const lignes: LigneCommande[] = [
        { produit: p1, quantite: 1, prixUnitaire: p1.prix, sousTotal: p1.prix },
        { produit: p2, quantite: 2, prixUnitaire: p2.prix, sousTotal: p2.prix * 2 }
      ];
      const montantTotal = lignes.reduce((s, l) => s + l.sousTotal, 0);
      const commande: Commande = {
        id: this.nextId,
        numeroCommande: `CMD-2026-${String(this.nextId).padStart(4, '0')}`,
        dateCommande: date,
        client,
        lignes,
        montantTotal,
        statut: 'validee'
      };
      this.commandes.push(commande);
      this.factureService.genererFactureDepuisCommande(commande);
      this.nextId++;
    }
  }

  getCommandes(): Promise<Commande[]> {
    return this.simulerDelai([...this.commandes]);
  }

  getCommandeById(id: number): Promise<Commande | undefined> {
    return this.simulerDelai(this.commandes.find(c => c.id === id));
  }

  /**
   * Valide une commande avec logique transactionnelle :
   * 1. Vérifie le stock pour chaque produit
   * 2. Déduit les quantités vendues
   * 3. Génère la facture
   * 4. Enregistre la commande
   */
  async validerCommande(commande: Omit<Commande, 'id' | 'numeroCommande' | 'statut'>): Promise<{ succes: boolean; message: string; commande?: Commande }> {
    // Étape 1 : Vérification du stock
    for (const ligne of commande.lignes) {
      const produit = this.produitService.getProduitsDirect().find(p => p.id === ligne.produit.id);
      if (!produit || produit.quantiteStock < ligne.quantite) {
        return {
          succes: false,
          message: `Stock insuffisant pour "${ligne.produit.nom}" (disponible: ${produit?.quantiteStock ?? 0}, demandé: ${ligne.quantite})`
        };
      }
    }

    // Étape 2 : Déduction du stock
    for (const ligne of commande.lignes) {
      await this.produitService.deduireStock(ligne.produit.id, ligne.quantite);
    }

    // Étape 3 : Création de la commande
    const nouvelleCommande: Commande = {
      ...commande,
      id: this.nextId,
      numeroCommande: `CMD-2026-${String(this.nextId).padStart(4, '0')}`,
      statut: 'validee'
    };
    this.commandes.push(nouvelleCommande);
    this.nextId++;

    // Étape 4 : Génération de la facture
    this.factureService.genererFactureDepuisCommande(nouvelleCommande);

    return { succes: true, message: 'Commande validée avec succès', commande: nouvelleCommande };
  }

  deleteCommande(id: number): Promise<boolean> {
    const index = this.commandes.findIndex(c => c.id === id);
    if (index === -1) return this.simulerDelai(false);
    this.commandes.splice(index, 1);
    return this.simulerDelai(true);
  }

  getCount(): number { return this.commandes.length; }
  getChiffreAffaires(): number {
    return this.commandes.filter(c => c.statut === 'validee').reduce((s, c) => s + c.montantTotal, 0);
  }
}
