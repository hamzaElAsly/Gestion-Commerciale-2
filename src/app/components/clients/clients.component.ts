import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Client } from '../../models/client';
import { ClientService } from '../../services/client.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.css']
})
export class ClientsComponent implements OnInit, OnDestroy {

  clients: Client[] = [];
  clientsFiltres: Client[] = [];
  clientForm!: FormGroup;

  modeEdition = false;
  clientEnEdition: Client | null = null;
  afficherFormulaire = false;
  chargement = true;
  rechercheTerme = '';
  messageAlerte: { type: string; texte: string } | null = null;

  private alerteTimeout: any;

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private route: ActivatedRoute
  ) {}

  /**
   * ngOnInit : initialise le formulaire et charge les données.
   * C'est le bon endroit pour effectuer les appels HTTP/Promise initiaux.
   */
  ngOnInit(): void {
    this.initForm();
    this.chargerClients();

    // Ouvrir le formulaire si l'URL contient ?action=nouveau
    this.route.queryParams.subscribe(params => {
      if (params['action'] === 'nouveau') this.ouvrirFormulaire();
    });
  }

  ngOnDestroy(): void { if (this.alerteTimeout) clearTimeout(this.alerteTimeout); }

  initForm(client?: Client): void {
    this.clientForm = this.fb.group({
      nom:       [client?.nom || '',       [Validators.required, Validators.minLength(2)]],
      prenom:    [client?.prenom || '',    [Validators.required, Validators.minLength(2)]],
      email:     [client?.email || '',     [Validators.required, Validators.email]],
      telephone: [client?.telephone || '', [Validators.required, Validators.pattern(/^0[5-7]\d{8}$/)]],
      adresse:   [client?.adresse || '',   [Validators.required, Validators.minLength(5)]]
    });
  }

  async chargerClients(): Promise<void> {
    this.chargement = true;
    try {
      this.clients = await this.clientService.getClients();
      this.filtrerClients();
    } finally {
      this.chargement = false;
    }
  }

  filtrerClients(): void {
    if (!this.rechercheTerme.trim()) {
      this.clientsFiltres = [...this.clients];
    } else {
      const t = this.rechercheTerme.toLowerCase();
      this.clientsFiltres = this.clients.filter(c =>
        c.nom.toLowerCase().includes(t) ||
        c.prenom.toLowerCase().includes(t) ||
        c.email.toLowerCase().includes(t)
      );
    }
  }

  ouvrirFormulaire(client?: Client): void {
    this.modeEdition = !!client;
    this.clientEnEdition = client || null;
    this.initForm(client);
    this.afficherFormulaire = true;
  }

  fermerFormulaire(): void {
    this.afficherFormulaire = false;
    this.clientEnEdition = null;
    this.modeEdition = false;
    this.clientForm.reset();
  }

  async soumettreFormulaire(): Promise<void> {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }

    const donnees = this.clientForm.value;

    if (this.modeEdition && this.clientEnEdition) {
      const clientMaj: Client = { ...donnees, id: this.clientEnEdition.id };
      const ok = await this.clientService.updateClient(clientMaj);
      if (ok) {
        this.afficherMessage('success', `Client ${donnees.prenom} ${donnees.nom} modifié avec succès.`);
        await this.chargerClients();
        this.fermerFormulaire();
      }
    } else {
      await this.clientService.addClient(donnees);
      this.afficherMessage('success', `Client ${donnees.prenom} ${donnees.nom} ajouté avec succès.`);
      await this.chargerClients();
      this.fermerFormulaire();
    }
  }

  async supprimerClient(client: Client): Promise<void> {
    if (!confirm(`Supprimer le client ${client.prenom} ${client.nom} ?`)) return;
    const ok = await this.clientService.deleteClient(client.id);
    if (ok) {
      this.afficherMessage('warning', `Client ${client.prenom} ${client.nom} supprimé.`);
      await this.chargerClients();
    }
  }

  afficherMessage(type: string, texte: string): void {
    this.messageAlerte = { type, texte };
    if (this.alerteTimeout) clearTimeout(this.alerteTimeout);
    this.alerteTimeout = setTimeout(() => this.messageAlerte = null, 4000);
  }

  // Raccourcis pour la validation dans le template
  get f() { return this.clientForm.controls; }
  estInvalide(champ: string) { return this.f[champ].invalid && this.f[champ].touched; }
}
