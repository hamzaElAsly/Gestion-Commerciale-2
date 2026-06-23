import { Injectable } from '@angular/core';
import { Facture } from '../models/facture';
import { Commande } from '../models/commande';

@Injectable({ providedIn: 'root' })
export class FactureService {

  private factures: Facture[] = [];
  private nextId = 1;
  private readonly TVA_TAUX = 0.20;

  private simulerDelai<T>(valeur: T, ms = 300): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(valeur), ms));
  }

  /** Génère automatiquement une facture à partir d'une commande validée */
  genererFactureDepuisCommande(commande: Commande): Facture {
    const montantHT = commande.montantTotal;
    const tva = montantHT * this.TVA_TAUX;
    const facture: Facture = {
      id: this.nextId,
      numeroFacture: `FAC-2026-${String(this.nextId).padStart(4, '0')}`,
      dateFacture: new Date(commande.dateCommande),
      client: commande.client,
      lignes: commande.lignes,
      montantHT,
      tva,
      montantTTC: montantHT + tva,
      commandeId: commande.id
    };
    this.factures.push(facture);
    this.nextId++;
    return facture;
  }

  getFactures(): Promise<Facture[]> {
    return this.simulerDelai([...this.factures]);
  }

  getFactureById(id: number): Promise<Facture | undefined> {
    return this.simulerDelai(this.factures.find(f => f.id === id));
  }

  getFactureByCommandeId(commandeId: number): Promise<Facture | undefined> {
    return this.simulerDelai(this.factures.find(f => f.commandeId === commandeId));
  }

  getCount(): number { return this.factures.length; }
}
