import { Client } from './client';
import { LigneCommande } from './commande';

export interface Facture {
  id: number;
  numeroFacture: string;
  dateFacture: Date;
  client: Client;
  lignes: LigneCommande[];
  montantHT: number;
  tva: number;
  montantTTC: number;
  commandeId: number;
}
