import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  Circuit, ChronoCreate, Comparaison, FichePilote,
  LeaderboardLigne, Pilote, Tour, Voiture
} from './models';

@Injectable({ providedIn: 'root' })
export class HotlapService {
  private http = inject(HttpClient);
  private api = '/api';

  getCircuits() { return this.http.get<Circuit[]>(`${this.api}/circuits`); }
  getPilotes()  { return this.http.get<Pilote[]>(`${this.api}/pilotes`); }
  getVoitures() { return this.http.get<Voiture[]>(`${this.api}/voitures`); }

  getLeaderboard(circuitId: number, jeu = '', categorie = '') {
    let params = new HttpParams();
    if (jeu) params = params.set('jeu', jeu);
    if (categorie) params = params.set('categorie', categorie);
    return this.http.get<LeaderboardLigne[]>(`${this.api}/circuits/${circuitId}/leaderboard`, { params });
  }

  ajouterChrono(chrono: ChronoCreate) {
    return this.http.post<void>(`${this.api}/chronos`, chrono);
  }

  ajouterPilote(p: Omit<Pilote, 'id'>)   { return this.http.post<Pilote>(`${this.api}/pilotes`, p); }
  ajouterCircuit(c: Omit<Circuit, 'id'>) { return this.http.post<Circuit>(`${this.api}/circuits`, c); }
  ajouterVoiture(v: Omit<Voiture, 'id'>) { return this.http.post<Voiture>(`${this.api}/voitures`, v); }

  getFiche(piloteId: number) {
    return this.http.get<FichePilote>(`${this.api}/pilotes/${piloteId}/fiche`);
  }

  getProgression(piloteId: number, circuitId: number) {
    return this.http.get<Tour[]>(`${this.api}/pilotes/${piloteId}/circuits/${circuitId}/tours`);
  }

  comparer(p1: number, p2: number) {
    return this.http.get<Comparaison>(`${this.api}/pilotes/comparaison`, { params: { p1, p2 } });
  }
}