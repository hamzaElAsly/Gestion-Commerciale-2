import { Client } from './client';
import { Produit } from './produit';

export interface LigneCommande {
  produit: Produit;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface Commande {
  id: number;
  numeroCommande: string;
  dateCommande: Date;
  client: Client;
  lignes: LigneCommande[];
  montantTotal: number;
  statut: 'en_cours' | 'validee' | 'annulee';
}
