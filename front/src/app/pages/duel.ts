import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { Comparaison, Pilote } from '../models';
import { TempsPipe } from '../temps.pipe';

@Component({
  selector: 'app-duel',
  imports: [RouterLink, TempsPipe],
  template: `
    <h2>Duel</h2>

    <div class="filtres">
      <select (change)="p1.set(+$any($event.target).value); comparer()">
        <option value="0" disabled selected>Pilote 1</option>
        @for (p of pilotes(); track p.id) { <option [value]="p.id">{{ p.pseudo }}</option> }
      </select>
      <span class="vs">VS</span>
      <select (change)="p2.set(+$any($event.target).value); comparer()">
        <option value="0" disabled selected>Pilote 2</option>
        @for (p of pilotes(); track p.id) { <option [value]="p.id">{{ p.pseudo }}</option> }
      </select>
    </div>

    @if (duel(); as d) {
      <div class="score">
        <span [class.gagnant]="d.victoires1 > d.victoires2">{{ d.pilote1 }}</span>
        <span class="chiffres">{{ d.victoires1 }} – {{ d.victoires2 }}</span>
        <span [class.gagnant]="d.victoires2 > d.victoires1">{{ d.pilote2 }}</span>
      </div>

      <table class="timing">
        <thead>
          <tr><th>CIRCUIT</th><th>{{ d.pilote1 }}</th><th>{{ d.pilote2 }}</th><th>ÉCART</th></tr>
        </thead>
        <tbody>
          @for (l of d.lignes; track l.circuitId) {
            <tr>
              <td><a class="lien" [routerLink]="['/circuits', l.circuitId]">{{ l.circuit }}</a></td>
              <td class="temps" [class.vert]="gagne(l.temps1, l.temps2)">{{ l.temps1 !== null ? (l.temps1 | temps) : '—' }}</td>
              <td class="temps" [class.vert]="gagne(l.temps2, l.temps1)">{{ l.temps2 !== null ? (l.temps2 | temps) : '—' }}</td>
              <td class="ecart">{{ ecart(l.temps1, l.temps2) }}</td>
            </tr>
          } @empty {
            <tr><td colspan="4">Aucun circuit en commun.</td></tr>
          }
        </tbody>
      </table>
    }
  `
})
export class DuelPage implements OnInit {
  private api = inject(HotlapService);

  pilotes = signal<Pilote[]>([]);
  p1 = signal(0);
  p2 = signal(0);
  duel = signal<Comparaison | null>(null);

  ngOnInit() {
    this.api.getPilotes().subscribe(d => this.pilotes.set(d));
  }

  comparer() {
    if (this.p1() === 0 || this.p2() === 0 || this.p1() === this.p2()) {
      this.duel.set(null);
      return;
    }
    this.api.comparer(this.p1(), this.p2()).subscribe(d => this.duel.set(d));
  }

  gagne(moi: number | null, autre: number | null): boolean {
    return moi !== null && (autre === null || moi < autre);
  }

  ecart(t1: number | null, t2: number | null): string {
    if (t1 === null || t2 === null) return '';
    return (Math.abs(t1 - t2) / 1000).toFixed(3);
  }
}