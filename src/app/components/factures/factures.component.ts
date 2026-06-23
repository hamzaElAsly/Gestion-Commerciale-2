import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Facture } from '../../models/facture';
import { FactureService } from '../../services/facture.service';

@Component({
  selector: 'app-factures',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './factures.component.html',
  styleUrls: ['./factures.component.css']
})
export class FacturesComponent implements OnInit {

  factures: Facture[] = [];
  factureDetail: Facture | null = null;
  chargement = true;

  constructor(private factureService: FactureService) {}

  /**
   * ngOnInit : récupère l'historique des factures via Promise
   */
  ngOnInit(): void {
    this.chargerFactures();
  }

  async chargerFactures(): Promise<void> {
    this.chargement = true;
    try {
      this.factures = await this.factureService.getFactures();
    } finally {
      this.chargement = false;
    }
  }

  voirDetail(facture: Facture): void {
    this.factureDetail = facture;
  }

  fermerDetail(): void {
    this.factureDetail = null;
  }

  getTotalTTC(): number {
    return this.factures.reduce((s, f) => s + f.montantTTC, 0);
  }

  imprimer(): void {
    window.print();
  }
}
