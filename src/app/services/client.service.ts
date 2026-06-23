import { Injectable } from '@angular/core';
import { Client } from '../models/client';

@Injectable({ providedIn: 'root' })
export class ClientService {

  // Données en mémoire simulant une base de données
  private clients: Client[] = [
    { id: 1, nom: 'El Alaoui', prenom: 'Mohammed', email: 'mohammed.elalaoui@email.ma', telephone: '0661234567', adresse: 'Av. Hassan II, Casablanca' },
    { id: 2, nom: 'Benali', prenom: 'Fatima', email: 'fatima.benali@email.ma', telephone: '0662345678', adresse: 'Rue Allal Ben Abdellah, Rabat' },
    { id: 3, nom: 'Tazi', prenom: 'Youssef', email: 'youssef.tazi@email.ma', telephone: '0663456789', adresse: 'Bd Mohammed V, Marrakech' },
    { id: 4, nom: 'Cherkaoui', prenom: 'Aicha', email: 'aicha.cherkaoui@email.ma', telephone: '0664567890', adresse: 'Av. Fal Ould Oumeir, Agadir' },
    { id: 5, nom: 'Idrissi', prenom: 'Khalid', email: 'khalid.idrissi@email.ma', telephone: '0665678901', adresse: 'Rue Sidi Bou Abid, Fès' },
    { id: 6, nom: 'Hassani', prenom: 'Zineb', email: 'zineb.hassani@email.ma', telephone: '0666789012', adresse: 'Av. Mohammed VI, Tanger' },
    { id: 7, nom: 'Ouali', prenom: 'Rachid', email: 'rachid.ouali@email.ma', telephone: '0667890123', adresse: 'Rue de la Paix, Meknès' },
    { id: 8, nom: 'Alami', prenom: 'Nadia', email: 'nadia.alami@email.ma', telephone: '0668901234', adresse: 'Bd Abdelkrim Khattabi, Oujda' },
    { id: 9, nom: 'Berrada', prenom: 'Omar', email: 'omar.berrada@email.ma', telephone: '0669012345', adresse: 'Av. des FAR, Tétouan' },
    { id: 10, nom: 'Squalli', prenom: 'Leila', email: 'leila.squalli@email.ma', telephone: '0660123456', adresse: 'Rue Ibn Rochd, Kenitra' }
  ];

  private nextId = 11;

  // Simule un délai réseau via setTimeout (Promise)
  private simulerDelai<T>(valeur: T, ms = 400): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(valeur), ms));
  }

  /** Récupère tous les clients — retourne une Promise<Client[]> */
  getClients(): Promise<Client[]> {
    return this.simulerDelai([...this.clients]);
  }

  /** Récupère un client par son id */
  getClientById(id: number): Promise<Client | undefined> {
    const client = this.clients.find(c => c.id === id);
    return this.simulerDelai(client);
  }

  /** Ajoute un nouveau client */
  addClient(client: Omit<Client, 'id'>): Promise<Client> {
    const nouveau: Client = { ...client, id: this.nextId++ };
    this.clients.push(nouveau);
    return this.simulerDelai(nouveau);
  }

  /** Met à jour un client existant */
  updateClient(client: Client): Promise<boolean> {
    const index = this.clients.findIndex(c => c.id === client.id);
    if (index === -1) return this.simulerDelai(false);
    this.clients[index] = { ...client };
    return this.simulerDelai(true);
  }

  /** Supprime un client */
  deleteClient(id: number): Promise<boolean> {
    const index = this.clients.findIndex(c => c.id === id);
    if (index === -1) return this.simulerDelai(false);
    this.clients.splice(index, 1);
    return this.simulerDelai(true);
  }

  /** Recherche clients par nom ou prénom */
  searchClients(terme: string): Promise<Client[]> {
    const t = terme.toLowerCase();
    const resultats = this.clients.filter(c =>
      c.nom.toLowerCase().includes(t) ||
      c.prenom.toLowerCase().includes(t) ||
      c.email.toLowerCase().includes(t)
    );
    return this.simulerDelai(resultats);
  }

  getCount(): number { return this.clients.length; }
}
