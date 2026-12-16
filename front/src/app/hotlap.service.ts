import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  ChampionnatLigne, ChronoCreate, Circuit, CircuitResume, Comparaison, Dashboard,
  FichePilote, Jeu, LeaderboardLigne, Meteo, Pilote, ResultatChrono, Tour, Voiture
} from './models';

@Injectable({ providedIn: 'root' })
export class HotlapService {
  private http = inject(HttpClient);
  private api = '/api'; // proxy.conf.json en dev, nginx en Docker

  // ---------- Accueil & championnat ----------
  getDashboard() {
    return this.http.get<Dashboard>(`${this.api}/dashboard`);
  }

  getChampionnat(jeu: Jeu | '' = '') {
    let params = new HttpParams();
    if (jeu) params = params.set('jeu', jeu);
    return this.http.get<ChampionnatLigne[]>(`${this.api}/championnat`, { params });
  }

  // ---------- Circuits & leaderboard ----------
  getCircuitsResume() {
    return this.http.get<CircuitResume[]>(`${this.api}/circuits/resume`);
  }

  getLeaderboard(circuitId: number, jeu: Jeu | '' = '', categorie = '', meteo: Meteo | '' = '') {
    let params = new HttpParams();
    if (jeu) params = params.set('jeu', jeu);
    if (categorie) params = params.set('categorie', categorie);
    if (meteo) params = params.set('meteo', meteo);
    return this.http.get<LeaderboardLigne[]>(`${this.api}/circuits/${circuitId}/leaderboard`, { params });
  }

  // ---------- Chronos ----------
  ajouterChrono(chrono: ChronoCreate) {
    return this.http.post<ResultatChrono>(`${this.api}/chronos`, chrono);
  }

  supprimerChrono(id: number) {
    return this.http.delete<void>(`${this.api}/chronos/${id}`);
  }

  // ---------- Pilotes ----------
  getPilotes() { return this.http.get<Pilote[]>(`${this.api}/pilotes`); }
  creerPilote(p: Omit<Pilote, 'id'>) { return this.http.post<Pilote>(`${this.api}/pilotes`, p); }
  modifierPilote(id: number, p: Omit<Pilote, 'id'>) { return this.http.put<Pilote>(`${this.api}/pilotes/${id}`, p); }
  supprimerPilote(id: number) { return this.http.delete<void>(`${this.api}/pilotes/${id}`); }

  getFiche(piloteId: number) {
    return this.http.get<FichePilote>(`${this.api}/pilotes/${piloteId}/fiche`);
  }

  getProgression(piloteId: number, circuitId: number) {
    return this.http.get<Tour[]>(`${this.api}/pilotes/${piloteId}/circuits/${circuitId}/tours`);
  }

  comparer(p1: number, p2: number) {
    return this.http.get<Comparaison>(`${this.api}/pilotes/comparaison`, { params: { p1, p2 } });
  }

  // ---------- Circuits (CRUD) ----------
  getCircuits() { return this.http.get<Circuit[]>(`${this.api}/circuits`); }
  creerCircuit(c: Omit<Circuit, 'id'>) { return this.http.post<Circuit>(`${this.api}/circuits`, c); }
  modifierCircuit(id: number, c: Omit<Circuit, 'id'>) { return this.http.put<Circuit>(`${this.api}/circuits/${id}`, c); }
  supprimerCircuit(id: number) { return this.http.delete<void>(`${this.api}/circuits/${id}`); }

  // ---------- Voitures (CRUD) ----------
  getVoitures() { return this.http.get<Voiture[]>(`${this.api}/voitures`); }
  creerVoiture(v: Omit<Voiture, 'id'>) { return this.http.post<Voiture>(`${this.api}/voitures`, v); }
  modifierVoiture(id: number, v: Omit<Voiture, 'id'>) { return this.http.put<Voiture>(`${this.api}/voitures/${id}`, v); }
  supprimerVoiture(id: number) { return this.http.delete<void>(`${this.api}/voitures/${id}`); }
}
