import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { FichePilote, RecordPilote, Tour } from '../models';
import { TempsPipe } from '../temps.pipe';

interface TourAffiche extends Tour {
  numero: number;
  recordPerso: boolean;
  gainMs: number;
}

@Component({
  selector: 'app-pilote',
  imports: [RouterLink, TempsPipe],
  template: `
    @if (fiche(); as f) {
      <a routerLink="/" class="retour">← Circuits</a>
      <h2>{{ f.pseudo }}</h2>

      <div class="stats">
        <div><span class="val">{{ f.nbTours }}</span><span class="lib">Tours</span></div>
        <div><span class="val">{{ f.records.length }}</span><span class="lib">Circuits</span></div>
        <div><span class="val violet">{{ f.nbVictoires }}</span><span class="lib">P1</span></div>
      </div>

      <h3>Records</h3>
      <table class="timing">
        <thead>
          <tr><th>CIRCUIT</th><th>VOITURE</th><th>TEMPS</th><th>POS</th></tr>
        </thead>
        <tbody>
          @for (r of f.records; track r.circuitId) {
            <tr class="cliquable" [class.selection]="circuitSelectionne()?.circuitId === r.circuitId"
                (click)="voirProgression(r)">
              <td>{{ r.circuit }}</td>
              <td>{{ r.voiture }}</td>
              <td class="temps" [class.violet]="r.position === 1">{{ r.tempsMs | temps }}</td>
              <td class="pos">P{{ r.position }}<span class="sur">/{{ r.nbPilotes }}</span></td>
            </tr>
          } @empty {
            <tr><td colspan="4">Aucun chrono pour l'instant.</td></tr>
          }
        </tbody>
      </table>

      @if (circuitSelectionne(); as c) {
        <h3>Progression — {{ c.circuit }}</h3>

        @if (graph(); as g) {
          <svg class="graph" [attr.viewBox]="'0 0 ' + g.W + ' ' + g.H">
            <line [attr.x1]="g.P" [attr.x2]="g.W - g.P" [attr.y1]="g.P" [attr.y2]="g.P" class="axe" />
            <line [attr.x1]="g.P" [attr.x2]="g.W - g.P" [attr.y1]="g.H - g.P" [attr.y2]="g.H - g.P" class="axe" />
            <text [attr.x]="g.W - g.P" [attr.y]="g.P - 8" class="label">{{ g.min | temps }}</text>
            <text [attr.x]="g.W - g.P" [attr.y]="g.H - g.P + 18" class="label">{{ g.max | temps }}</text>

            <polyline [attr.points]="g.ligne" class="courbe" />
            @for (p of g.points; track p.tour.id) {
              <circle [attr.cx]="p.x" [attr.cy]="p.y" r="6" [class.pb]="p.tour.recordPerso">
                <title>#{{ p.tour.numero }} — {{ p.tour.tempsMs | temps }}</title>
              </circle>
            }
          </svg>
        }

        <table class="timing">
          <thead>
            <tr><th>#</th><th>DATE</th><th>VOITURE</th><th>TEMPS</th><th>GAIN</th></tr>
          </thead>
          <tbody>
            @for (t of tours(); track t.id) {
              <tr>
                <td class="pos">{{ t.numero }}</td>
                <td>{{ t.dateTour }}</td>
                <td>{{ t.voiture }}</td>
                <td class="temps" [class.vert]="t.recordPerso">{{ t.tempsMs | temps }}</td>
                <td class="vert">{{ t.recordPerso && t.gainMs > 0 ? '-' + (t.gainMs / 1000).toFixed(3) : '' }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    }
  `
})
export class PilotePage implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(HotlapService);

  piloteId = 0;
  fiche = signal<FichePilote | null>(null);
  circuitSelectionne = signal<RecordPilote | null>(null);
  tours = signal<TourAffiche[]>([]);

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

    return {
      W, H, P, min, max, points,
      ligne: points.map(p => `${p.x},${p.y}`).join(' ')
    };
  });

  ngOnInit() {
    this.piloteId = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getFiche(this.piloteId).subscribe(f => {
      this.fiche.set(f);
      if (f.records.length > 0) {
        this.voirProgression(f.records[0]);
      }
    });
  }

  voirProgression(r: RecordPilote) {
    this.circuitSelectionne.set(r);
    this.api.getProgression(this.piloteId, r.circuitId).subscribe(liste => {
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
}