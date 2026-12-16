import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { Comparaison, Pilote } from '../models';
import { TempsPipe } from '../pipes';

@Component({
  selector: 'app-duel',
  imports: [RouterLink, TempsPipe],
  template: `
    <h2>Duel</h2>

    <div class="filtres">
      <select (change)="p1.set(+$any($event.target).value); comparer()">
        <option value="0" disabled [selected]="p1() === 0">Pilote 1</option>
        @for (p of pilotes(); track p.id) { <option [value]="p.id" [selected]="p.id === p1()">{{ p.pseudo }}</option> }
      </select>
      <span class="vs">VS</span>
      <select (change)="p2.set(+$any($event.target).value); comparer()">
        <option value="0" disabled [selected]="p2() === 0">Pilote 2</option>
        @for (p of pilotes(); track p.id) { <option [value]="p.id" [selected]="p.id === p2()">{{ p.pseudo }}</option> }
      </select>
    </div>

    @if (duel(); as d) {
      <div class="score">
        <span class="cote" [style.color]="d.pilote1.couleur" [class.perdant]="d.victoires1 < d.victoires2">{{ d.pilote1.pseudo }}</span>
        <span class="chiffres">{{ d.victoires1 }} – {{ d.victoires2 }}</span>
        <span class="cote" [style.color]="d.pilote2.couleur" [class.perdant]="d.victoires2 < d.victoires1">{{ d.pilote2.pseudo }}</span>
      </div>

      <table class="timing">
        <thead>
          <tr><th>CIRCUIT</th><th>{{ d.pilote1.pseudo }}</th><th>{{ d.pilote2.pseudo }}</th><th>ÉCART</th></tr>
        </thead>
        <tbody>
          @for (l of d.lignes; track l.circuitId) {
            <tr>
              <td><a class="lien" [routerLink]="['/circuits', l.circuitId]">{{ l.circuit }}</a></td>
              <td class="temps" [class.vert]="gagne(l.temps1, l.temps2)">{{ l.temps1 | temps }}</td>
              <td class="temps" [class.vert]="gagne(l.temps2, l.temps1)">{{ l.temps2 | temps }}</td>
              <td class="ecart">{{ ecart(l.temps1, l.temps2) }}</td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="vide">Aucun des deux n'a encore roulé.</td></tr>
          }
        </tbody>
      </table>
      <p class="gris petit">Pas de temps sur un circuit = forfait : le point va à l'autre pilote.</p>
    } @else {
      <p class="gris">Choisis deux pilotes différents.</p>
    }
  `
})
export class DuelPage implements OnInit {
  private api = inject(HotlapService);
  private toast = inject(ToastService);

  // Query params optionnels : /duel?p1=1&p2=2
  qp1 = input<string>(undefined, { alias: 'p1' });
  qp2 = input<string>(undefined, { alias: 'p2' });

  pilotes = signal<Pilote[]>([]);
  p1 = signal(0);
  p2 = signal(0);
  duel = signal<Comparaison | null>(null);

  ngOnInit() {
    this.p1.set(Number(this.qp1() ?? 0));
    this.p2.set(Number(this.qp2() ?? 0));

    this.api.getPilotes().subscribe(liste => {
      this.pilotes.set(liste);
      // Si un seul pilote est imposé (bouton "Défier"), on propose le premier adversaire disponible
      if (this.p1() && !this.p2()) {
        const adversaire = liste.find(p => p.id !== this.p1());
        if (adversaire) {
          this.p2.set(adversaire.id);
        }
      }
      this.comparer();
    });
  }

  comparer() {
    if (!this.p1() || !this.p2() || this.p1() === this.p2()) {
      this.duel.set(null);
      return;
    }
    this.api.comparer(this.p1(), this.p2()).subscribe({
      next: d => this.duel.set(d),
      error: e => this.toast.erreur(e)
    });
  }

  gagne(moi: number | null, autre: number | null): boolean {
    return moi !== null && (autre === null || moi < autre);
  }

  ecart(t1: number | null, t2: number | null): string {
    if (t1 === null || t2 === null) return '';
    return (Math.abs(t1 - t2) / 1000).toFixed(3);
  }
}
