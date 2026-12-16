import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { ChampionnatLigne, JEUX, Jeu } from '../models';

@Component({
  selector: 'app-championnat',
  imports: [RouterLink],
  template: `
    <div class="titre-page">
      <h2>Championnat</h2>
      <div class="filtres sans-marge">
        <select (change)="jeu.set($any($event.target).value)">
          <option value="">Tous les jeux</option>
          @for (j of jeux; track j.valeur) { <option [value]="j.valeur">{{ j.nom }}</option> }
        </select>
      </div>
    </div>
    <p class="gris petit">Barème F1 sur chaque circuit : 25 · 18 · 15 · 12 · 10 · 8 · 6 · 4 · 2 · 1</p>

    @if (podium().length > 0) {
      <div class="podium">
        @for (l of podium(); track l.pilote.id) {
          <a class="marche" [class]="'marche p' + l.position" [routerLink]="['/pilotes', l.pilote.id]"
             [style.border-top-color]="l.pilote.couleur">
            <span class="numero" [style.background]="l.pilote.couleur">{{ l.pilote.numero ?? '–' }}</span>
            <span class="nom">{{ l.pilote.pseudo }}</span>
            <span class="pts">{{ l.points }} pts</span>
            <span class="rang">P{{ l.position }}</span>
          </a>
        }
      </div>
    }

    <table class="timing">
      <thead>
        <tr><th>POS</th><th>PILOTE</th><th>POINTS</th><th>VICTOIRES</th><th>PODIUMS</th><th>CIRCUITS</th></tr>
      </thead>
      <tbody>
        @for (l of lignes(); track l.pilote.id) {
          <tr [class.p1]="l.position === 1">
            <td class="pos">{{ l.position }}</td>
            <td>
              <span class="numero" [style.background]="l.pilote.couleur">{{ l.pilote.numero ?? '–' }}</span>
              <a class="lien" [routerLink]="['/pilotes', l.pilote.id]">{{ l.pilote.pseudo }}</a>
            </td>
            <td class="temps">{{ l.points }}</td>
            <td>{{ l.victoires }}</td>
            <td>{{ l.podiums }}</td>
            <td>{{ l.circuits }}</td>
          </tr>
        } @empty {
          <tr><td colspan="6" class="vide">Aucun chrono pour ce jeu.</td></tr>
        }
      </tbody>
    </table>
  `
})
export class ChampionnatPage {
  private api = inject(HotlapService);
  private toast = inject(ToastService);

  readonly jeux = JEUX;
  jeu = signal<Jeu | ''>('');
  lignes = signal<ChampionnatLigne[]>([]);

  // Ordre d'affichage du podium : P2 - P1 - P3
  podium = computed(() => {
    const top = this.lignes().slice(0, 3);
    if (top.length < 3) {
      return top;
    }
    return [top[1], top[0], top[2]];
  });

  constructor() {
    effect(() => {
      this.api.getChampionnat(this.jeu()).subscribe({
        next: data => this.lignes.set(data),
        error: e => this.toast.erreur(e)
      });
    });
  }
}
