import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { FichePilote, RecordPilote, Tour } from '../models';
import { DepuisPipe, EcartPipe, JeuPipe, MeteoPipe, TempsPipe } from '../pipes';

interface TourAffiche extends Tour {
  numero: number;
  recordPerso: boolean;
  gainMs: number; // temps gagné sur l'ancien record perso
}

@Component({
  selector: 'app-pilote',
  imports: [RouterLink, TempsPipe, EcartPipe, JeuPipe, MeteoPipe, DepuisPipe],
  template: `
    @if (fiche(); as f) {
      <a routerLink="/championnat" class="retour">← Championnat</a>

      <div class="titre-page">
        <div class="titre-pilote">
          <span class="numero grand" [style.background]="f.pilote.couleur">{{ f.pilote.numero ?? '–' }}</span>
          <h2>{{ f.pilote.pseudo }}</h2>
        </div>
        <div class="actions">
          <a class="btn" routerLink="/duel" [queryParams]="{ p1: f.pilote.id }">Défier</a>
          <a class="btn btn-jaune" routerLink="/chrono/nouveau" [queryParams]="{ piloteId: f.pilote.id }">+ Chrono</a>
        </div>
      </div>

      <div class="stats">
        <div><span class="val">{{ f.nbTours }}</span><span class="lib">Tours</span></div>
        <div><span class="val">{{ f.records.length }}</span><span class="lib">Circuits</span></div>
        <div><span class="val violet">{{ f.nbVictoires }}</span><span class="lib">P1</span></div>
        <div><span class="val">{{ f.nbPodiums }}</span><span class="lib">Podiums</span></div>
        <div><span class="val jaune">{{ f.points }}</span><span class="lib">Points</span></div>
      </div>

      <h3>Records</h3>
      <table class="timing">
        <thead>
          <tr><th>CIRCUIT</th><th>VOITURE</th><th>JEU</th><th>TEMPS</th><th>AU RECORD</th><th>POS</th></tr>
        </thead>
        <tbody>
          @for (r of f.records; track r.circuitId) {
            <tr class="cliquable" [class.selection]="selection()?.circuitId === r.circuitId" (click)="selectionner(r)">
              <td>{{ r.circuit }}</td>
              <td>{{ r.voiture }}</td>
              <td><span class="badge">{{ r.jeu | jeu }}</span></td>
              <td class="temps" [class.violet]="r.position === 1">{{ r.tempsMs | temps }}</td>
              <td class="ecart">{{ r.position === 1 ? 'RECORD' : (r.ecartRecordMs | ecart) }}</td>
              <td class="pos">P{{ r.position }}<span class="sur">/{{ r.nbPilotes }}</span></td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="vide">Aucun chrono pour l'instant.</td></tr>
          }
        </tbody>
      </table>

      @if (selection(); as s) {
        <div class="titre-page">
          <h3>Progression — {{ s.circuit }}</h3>
          <a class="lien petit" [routerLink]="['/circuits', s.circuitId]">Voir le classement →</a>
        </div>

        @if (graph(); as g) {
          <svg class="graph" [attr.viewBox]="'0 0 ' + g.W + ' ' + g.H">
            <line [attr.x1]="g.P" [attr.x2]="g.W - g.P" [attr.y1]="g.P" [attr.y2]="g.P" class="axe" />
            <line [attr.x1]="g.P" [attr.x2]="g.W - g.P" [attr.y1]="g.H - g.P" [attr.y2]="g.H - g.P" class="axe" />
            <text [attr.x]="g.W - g.P" [attr.y]="g.P - 8" class="label">{{ g.min | temps }}</text>
            <text [attr.x]="g.W - g.P" [attr.y]="g.H - g.P + 18" class="label">{{ g.max | temps }}</text>

            <polyline [attr.points]="g.ligne" class="courbe" [attr.stroke]="f.pilote.couleur" />
            @for (p of g.points; track p.tour.id) {
              <circle [attr.cx]="p.x" [attr.cy]="p.y" r="6" [class.pb]="p.tour.recordPerso">
                <title>#{{ p.tour.numero }} — {{ p.tour.tempsMs | temps }}</title>
              </circle>
            }
          </svg>
        }

        <table class="timing">
          <thead>
            <tr><th>#</th><th>DATE</th><th>VOITURE</th><th>JEU</th><th></th><th>TEMPS</th><th>GAIN</th><th></th></tr>
          </thead>
          <tbody>
            @for (t of tours(); track t.id) {
              <tr [title]="t.commentaire ?? ''">
                <td class="pos">{{ t.numero }}</td>
                <td>{{ t.dateTour | depuis }}</td>
                <td>{{ t.voiture }}@if (t.commentaire) { <span class="gris"> ✎</span> }</td>
                <td><span class="badge">{{ t.jeu | jeu }}</span></td>
                <td>{{ t.meteo | meteo }}</td>
                <td class="temps" [class.vert]="t.recordPerso">{{ t.tempsMs | temps }}</td>
                <td class="vert">{{ t.recordPerso && t.gainMs > 0 ? '-' + (t.gainMs / 1000).toFixed(3) : '' }}</td>
                <td><button class="icone" title="Supprimer ce tour" (click)="supprimerTour(t)">✕</button></td>
              </tr>
            }
          </tbody>
        </table>
      }
    }
  `
})
export class PilotePage {
  private api = inject(HotlapService);
  private toast = inject(ToastService);

  id = input.required<string>();
  private piloteId = computed(() => Number(this.id()));

  fiche = signal<FichePilote | null>(null);
  selection = signal<RecordPilote | null>(null);
  tours = signal<TourAffiche[]>([]);

  // Coordonnées SVG de la courbe de progression
  graph = computed(() => {
    const t = this.tours();
    if (t.length === 0) {
      return null;
    }
    const W = 800, H = 220, P = 30;

    let min = t[0].tempsMs;
    let max = t[0].tempsMs;
    for (const tour of t) {
      if (tour.tempsMs < min) min = tour.tempsMs;
      if (tour.tempsMs > max) max = tour.tempsMs;
    }
    const ecart = max - min || 1;

    const points = [];
    for (let i = 0; i < t.length; i++) {
      const x = t.length === 1 ? W / 2 : P + i * (W - 2 * P) / (t.length - 1);
      const y = P + (t[i].tempsMs - min) * (H - 2 * P) / ecart; // plus rapide = plus haut
      points.push({ x, y, tour: t[i] });
    }

    return { W, H, P, min, max, points, ligne: points.map(p => `${p.x},${p.y}`).join(' ') };
  });

  constructor() {
    effect(() => {
      const id = this.piloteId();
      this.selection.set(null);
      this.chargerFiche(id, null);
    });
  }
  
  private chargerFiche(id: number, garderCircuit: number | null) {
    this.api.getFiche(id).subscribe({
      next: f => {
        this.fiche.set(f);
        const cible = f.records.find(r => r.circuitId === garderCircuit) ?? f.records[0];
        if (cible) {
          this.selectionner(cible);
        } else {
          this.selection.set(null);
          this.tours.set([]);
        }
      },
      error: e => this.toast.erreur(e)
    });
  }

  selectionner(r: RecordPilote) {
    this.selection.set(r);
    this.api.getProgression(this.piloteId(), r.circuitId).subscribe(liste => {
      const res: TourAffiche[] = [];
      let meilleur: number | null = null;

      for (let i = 0; i < liste.length; i++) {
        const t = liste[i];
        const estRecord = meilleur === null || t.tempsMs < meilleur;
        const gain = estRecord && meilleur !== null ? meilleur - t.tempsMs : 0;
        if (estRecord) {
          meilleur = t.tempsMs;
        }
        res.push({ ...t, numero: i + 1, recordPerso: estRecord, gainMs: gain });
      }
      this.tours.set(res);
    });
  }

  supprimerTour(t: TourAffiche) {
    if (!confirm(`Supprimer le tour #${t.numero} ?`)) {
      return;
    }
    const circuitId = this.selection()?.circuitId ?? null;
    this.api.supprimerChrono(t.id).subscribe({
      next: () => {
        this.toast.afficher('Tour supprimé', 'info');
        this.chargerFiche(this.piloteId(), circuitId);
      },
      error: e => this.toast.erreur(e)
    });
  }
}
