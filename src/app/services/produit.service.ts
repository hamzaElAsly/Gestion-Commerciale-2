import { Injectable } from '@angular/core';
import { Produit } from '../models/produit';

@Injectable({ providedIn: 'root' })
export class ProduitService {

  private produits: Produit[] = [
    { id: 1, nom: 'Laptop Pro 15"', description: 'Ordinateur portable haute performance Intel i7, 16GB RAM, 512GB SSD', prix: 12500, quantiteStock: 15 },
    { id: 2, nom: 'Écran 27" 4K', description: 'Moniteur Ultra HD IPS, 144Hz, HDR400', prix: 4800, quantiteStock: 8 },
    { id: 3, nom: 'Clavier Mécanique', description: 'Clavier gaming Cherry MX Red, rétroéclairé RGB', prix: 890, quantiteStock: 25 },
    { id: 4, nom: 'Souris Ergonomique', description: 'Souris sans fil Bluetooth, 6 boutons programmables', prix: 450, quantiteStock: 30 },
    { id: 5, nom: 'Webcam HD 1080p', description: 'Caméra Web Full HD avec micro intégré, autofocus', prix: 680, quantiteStock: 20 },
    { id: 6, nom: 'Casque Audio Pro', description: 'Casque Bluetooth ANC, 30h autonomie, audio Hi-Fi', prix: 1200, quantiteStock: 12 },
    { id: 7, nom: 'SSD Externe 1TB', description: 'Disque SSD USB-C 3.2 Gen2, 1000 Mo/s lecture', prix: 950, quantiteStock: 18 },
    { id: 8, nom: 'Hub USB-C 7 ports', description: 'Concentrateur USB-C avec HDMI, SD, USB 3.0, PD 100W', prix: 380, quantiteStock: 35 },
    { id: 9, nom: 'Imprimante Laser', description: 'Imprimante A4 monochrome, WiFi, 30ppm, recto-verso auto', prix: 2200, quantiteStock: 7 },
    { id: 10, nom: 'Scanner A4', description: 'Scanner à plat 1200dpi, USB, compatible Windows/Mac', prix: 1100, quantiteStock: 10 },
    { id: 11, nom: 'Tablette Graphique', description: 'Tablette dessin A5, 8192 niveaux pression, stylet sans batterie', prix: 1800, quantiteStock: 9 },
    { id: 12, nom: 'Chaise Bureau Ergonomique', description: 'Siège réglable lombaire, accoudoirs 4D, maille respirante', prix: 3500, quantiteStock: 6 },
    { id: 13, nom: 'Bureau Réglable', description: 'Bureau sit-stand électrique, mémoire 3 positions, 160x80cm', prix: 5200, quantiteStock: 4 },
    { id: 14, nom: 'Batterie de Secours 20000mAh', description: 'Power bank USB-C PD 65W, charge rapide, 2 ports', prix: 320, quantiteStock: 40 },
    { id: 15, nom: 'Câble HDMI 4K 3m', description: 'Câble HDMI 2.1, 8K@60Hz, 4K@120Hz, eARC', prix: 95, quantiteStock: 50 },
    { id: 16, nom: 'Routeur WiFi 6', description: 'Routeur AX3000, WiFi 6, bande double, 4 antennes', prix: 1650, quantiteStock: 13 },
    { id: 17, nom: 'NAS 4 Baies', description: 'Serveur NAS pour 4 disques, Gigabit, Quad-Core, 4GB RAM', prix: 4200, quantiteStock: 3 },
    { id: 18, nom: 'Climatiseur Bureau', description: 'Mini climatiseur USB, refroidissement évaporatif, 3 vitesses', prix: 550, quantiteStock: 22 },
    { id: 19, nom: 'Lampe de Bureau LED', description: 'Lampe LED 12W, 5 températures, 5 luminosités, port USB', prix: 280, quantiteStock: 45 },
    { id: 20, nom: 'Tapis de Souris XXL', description: 'Tapis bureau 90x40cm, surface gaming, rebords cousus', prix: 180, quantiteStock: 60 }
  ];

  private nextId = 21;

  private simulerDelai<T>(valeur: T, ms = 400): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(valeur), ms));
  }

  getProduits(): Promise<Produit[]> {
    return this.simulerDelai([...this.produits]);
  }

  getProduitById(id: number): Promise<Produit | undefined> {
    return this.simulerDelai(this.produits.find(p => p.id === id));
  }

  addProduit(produit: Omit<Produit, 'id'>): Promise<Produit> {
    const nouveau: Produit = { ...produit, id: this.nextId++ };
    this.produits.push(nouveau);
    return this.simulerDelai(nouveau);
  }

  updateProduit(produit: Produit): Promise<boolean> {
    const index = this.produits.findIndex(p => p.id === produit.id);
    if (index === -1) return this.simulerDelai(false);
    this.produits[index] = { ...produit };
    return this.simulerDelai(true);
  }

  deleteProduit(id: number): Promise<boolean> {
    const index = this.produits.findIndex(p => p.id === id);
    if (index === -1) return this.simulerDelai(false);
    this.produits.splice(index, 1);
    return this.simulerDelai(true);
  }

  searchProduits(terme: string): Promise<Produit[]> {
    const t = terme.toLowerCase();
    return this.simulerDelai(this.produits.filter(p =>
      p.nom.toLowerCase().includes(t) || p.description.toLowerCase().includes(t)
    ));
  }

  /** Déduit le stock — utilisé lors de la validation d'une commande */
  deduireStock(produitId: number, quantite: number): Promise<boolean> {
    const produit = this.produits.find(p => p.id === produitId);
    if (!produit || produit.quantiteStock < quantite) return this.simulerDelai(false);
    produit.quantiteStock -= quantite;
    return this.simulerDelai(true);
  }

  getCount(): number { return this.produits.length; }
  getProduitsDirect(): Produit[] { return this.produits; }
}
