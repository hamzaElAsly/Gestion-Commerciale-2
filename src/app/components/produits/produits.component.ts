import { Component, OnInit, OnChanges, OnDestroy, SimpleChanges, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Produit } from '../../models/produit';
import { ProduitService } from '../../services/produit.service';
import { StockStatusDirective } from '../../directives/stock-status.directive';

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, StockStatusDirective],
  templateUrl: './produits.component.html',
  styleUrls: ['./produits.component.css']
})
export class ProduitsComponent implements OnInit, OnDestroy {

  produits: Produit[] = [];
  produitsFiltres: Produit[] = [];
  produitForm!: FormGroup;
  modeEdition = false;
  produitEnEdition: Produit | null = null;
  afficherFormulaire = false;
  chargement = true;
  rechercheTerme = '';
  filtreStock: 'tous' | 'disponible' | 'bas' | 'epuise' = 'tous';
  messageAlerte: { type: string; texte: string } | null = null;
  private alerteTimeout: any;

  constructor(private fb: FormBuilder, private produitService: ProduitService) {}

  /**
   * ngOnInit : chargement initial des produits via Promise
   */
  ngOnInit(): void {
    this.initForm();
    this.chargerProduits();
  }

  ngOnDestroy(): void {
    if (this.alerteTimeout) clearTimeout(this.alerteTimeout);
  }

  initForm(produit?: Produit): void {
    this.produitForm = this.fb.group({
      nom:           [produit?.nom || '',           [Validators.required, Validators.minLength(3)]],
      description:   [produit?.description || '',   [Validators.required, Validators.minLength(10)]],
      prix:          [produit?.prix || null,         [Validators.required, Validators.min(0.01)]],
      quantiteStock: [produit?.quantiteStock ?? 0,  [Validators.required, Validators.min(0)]]
    });
  }

  async chargerProduits(): Promise<void> {
    this.chargement = true;
    try {
      this.produits = await this.produitService.getProduits();
      this.appliquerFiltres();
    } finally {
      this.chargement = false;
    }
  }

  appliquerFiltres(): void {
    let liste = [...this.produits];
    if (this.rechercheTerme.trim()) {
      const t = this.rechercheTerme.toLowerCase();
      liste = liste.filter(p => p.nom.toLowerCase().includes(t) || p.description.toLowerCase().includes(t));
    }
    switch (this.filtreStock) {
      case 'disponible': liste = liste.filter(p => p.quantiteStock > 5); break;
      case 'bas':        liste = liste.filter(p => p.quantiteStock > 0 && p.quantiteStock <= 5); break;
      case 'epuise':     liste = liste.filter(p => p.quantiteStock === 0); break;
    }
    this.produitsFiltres = liste;
  }

  ouvrirFormulaire(produit?: Produit): void {
    this.modeEdition = !!produit;
    this.produitEnEdition = produit || null;
    this.initForm(produit);
    this.afficherFormulaire = true;
  }

  fermerFormulaire(): void {
    this.afficherFormulaire = false;
    this.produitEnEdition = null;
    this.modeEdition = false;
  }

  async soumettreFormulaire(): Promise<void> {
    if (this.produitForm.invalid) { this.produitForm.markAllAsTouched(); return; }
    const donnees = this.produitForm.value;
    if (this.modeEdition && this.produitEnEdition) {
      await this.produitService.updateProduit({ ...donnees, id: this.produitEnEdition.id });
      this.afficherMessage('success', `Produit "${donnees.nom}" modifié avec succès.`);
    } else {
      await this.produitService.addProduit(donnees);
      this.afficherMessage('success', `Produit "${donnees.nom}" ajouté avec succès.`);
    }
    await this.chargerProduits();
    this.fermerFormulaire();
  }

  async supprimerProduit(produit: Produit): Promise<void> {
    if (!confirm(`Supprimer le produit "${produit.nom}" ?`)) return;
    await this.produitService.deleteProduit(produit.id);
    this.afficherMessage('warning', `Produit "${produit.nom}" supprimé.`);
    await this.chargerProduits();
  }

  afficherMessage(type: string, texte: string): void {
    this.messageAlerte = { type, texte };
    if (this.alerteTimeout) clearTimeout(this.alerteTimeout);
    this.alerteTimeout = setTimeout(() => this.messageAlerte = null, 4000);
  }

  getStatutStock(p: Produit): string {
    if (p.quantiteStock === 0) return 'Épuisé';
    if (p.quantiteStock <= 5) return 'Stock bas';
    return 'Disponible';
  }

  get f() { return this.produitForm.controls; }
  estInvalide(champ: string) { return this.f[champ].invalid && this.f[champ].touched; }
}
