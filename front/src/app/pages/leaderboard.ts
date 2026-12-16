import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { Circuit, JEUX, Jeu, LeaderboardLigne, METEOS, Meteo } from '../models';
import { DepuisPipe, EcartPipe, JeuPipe, MeteoPipe, TempsPipe } from '../pipes';
import { formatEcart, formatTemps } from '../utils';

@Component({
  selector: 'app-leaderboard',
  imports: [RouterLink, DecimalPipe, TempsPipe, EcartPipe, JeuPipe, MeteoPipe, DepuisPipe],
  template: `
    <a routerLink="/circuits" class="retour">← Circuits</a>

    <div class="titre-page">
      <div>
        <h2>{{ circuit()?.nom }}</h2>
        <span class="gris">{{ circuit()?.pays }}@if (circuit()?.longueurKm) { · {{ circuit()?.longueurKm }} km }</span>
      </div>
      <div class="actions">
        <button class="btn" (click)="exporterCsv()" [disabled]="lignes().length === 0">Export CSV</button>
        <a class="btn btn-jaune" routerLink="/chrono/nouveau" [queryParams]="{ circuitId: id() }">+ Chrono</a>
      </div>
    </div>

    <div class="filtres">
      <select (change)="filtreJeu.set($any($event.target).value)">
        <option value="">Tous les jeux</option>
        @for (j of jeux; track j.valeur) { <option [value]="j.valeur">{{ j.nom }}</option> }
      </select>
      <select (change)="filtreCategorie.set($any($event.target).value)">
        <option value="">Toutes catégories</option>
        @for (cat of categories(); track cat) { <option [value]="cat">{{ cat }}</option> }
      </select>
      <select (change)="filtreMeteo.set($any($event.target).value)">
        <option value="">Toutes météos</option>
        @for (m of meteos; track m.valeur) { <option [value]="m.valeur">{{ m.icone }} {{ m.nom }}</option> }
      </select>
    </div>

    <table class="timing">
      <thead>
        <tr>
          <th>POS</th><th>PILOTE</th><th>VOITURE</th><th>JEU</th><th></th>
          <th>TEMPS</th><th>ÉCART</th><th class="masquable">VITESSE</th><th class="masquable">DATE</th>
        </tr>
      </thead>
      <tbody>
        @for (l of lignes(); track l.chronoId) {
          <tr [class.p1]="l.position === 1" [title]="l.commentaire ?? ''">
            <td class="pos">{{ l.position }}</td>
            <td>
              <span class="numero" [style.background]="l.pilote.couleur">{{ l.pilote.numero ?? '–' }}</span>
              <a class="lien" [routerLink]="['/pilotes', l.pilote.id]">{{ l.pilote.pseudo }}</a>
              @if (l.commentaire) { <span class="gris" title="{{ l.commentaire }}"> ✎</span> }
            </td>
            <td>{{ l.voiture }}</td>
            <td><span class="badge">{{ l.jeu | jeu }}</span></td>
            <td>{{ l.meteo | meteo }}</td>
            <td class="temps">{{ l.tempsMs | temps }}</td>
            <td class="ecart">{{ l.ecartMs | ecart }}</td>
            <td class="masquable gris">@if (l.vitesseKmh) { {{ l.vitesseKmh | number: '1.1-1' }} km/h }</td>
            <td class="masquable gris">{{ l.dateTour | depuis }}</td>
          </tr>
        } @empty {
          <tr><td colspan="9" class="vide">Aucun chrono avec ces filtres.</td></tr>
        }
      </tbody>
    </table>
  `
})
export class LeaderboardPage {
  private api = inject(HotlapService);
  private toast = inject(ToastService);

  // Paramètre de route :id (grâce à withComponentInputBinding)
  id = input.required<string>();

  readonly jeux = JEUX;
  readonly meteos = METEOS;

  circuit = signal<Circuit | null>(null);
  lignes = signal<LeaderboardLigne[]>([]);
  categories = signal<string[]>([]);

  filtreJeu = signal<Jeu | ''>('');
  filtreCategorie = signal('');
  filtreMeteo = signal<Meteo | ''>('');

  private circuitId = computed(() => Number(this.id()));

  constructor() {
    // Catégories disponibles = celles des voitures du garage
    this.api.getVoitures().subscribe(voitures => {
      const res: string[] = [];
      for (const v of voitures) {
        if (v.categorie && !res.includes(v.categorie)) {
          res.push(v.categorie);
        }
      }
      this.categories.set(res);
    });

    // Recharge le circuit quand l'id de la route change
    effect(() => {
      const id = this.circuitId();
      this.api.getCircuits().subscribe(cs => this.circuit.set(cs.find(c => c.id === id) ?? null));
    });

    // Recharge le classement dès que l'id ou un filtre change
    effect(() => {
      const id = this.circuitId();
      const jeu = this.filtreJeu();
      const categorie = this.filtreCategorie();
      const meteo = this.filtreMeteo();
      this.api.getLeaderboard(id, jeu, categorie, meteo).subscribe({
        next: data => this.lignes.set(data),
        error: e => this.toast.erreur(e)
      });
    });
  }

  exporterCsv() {
    const entete = ['Position', 'Pilote', 'Voiture', 'Jeu', 'Meteo', 'Temps', 'Ecart', 'Vitesse km/h', 'Date', 'Commentaire'];
    const lignesCsv = [entete.join(';')];
    for (const l of this.lignes()) {
      lignesCsv.push([
        l.position,
        l.pilote.pseudo,
        l.voiture,
        l.jeu,
        l.meteo,
        formatTemps(l.tempsMs),
        l.ecartMs === 0 ? '' : formatEcart(l.ecartMs),
        l.vitesseKmh ?? '',
        l.dateTour,
        (l.commentaire ?? '').replaceAll(';', ',')
      ].join(';'));
    }

    // Le BOM (﻿) permet à Excel de bien lire les accents
    const blob = new Blob(['﻿' + lignesCsv.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hotlap-${(this.circuit()?.nom ?? 'circuit').toLowerCase().replaceAll(' ', '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.afficher('Classement exporté', 'succes');
  }
}
