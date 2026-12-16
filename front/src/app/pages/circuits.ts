import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { CircuitResume } from '../models';
import { TempsPipe } from '../pipes';

@Component({
  selector: 'app-circuits',
  imports: [RouterLink, TempsPipe],
  template: `
    <div class="titre-page">
      <h2>Circuits</h2>
      <a routerLink="/garage" class="btn">+ Ajouter un circuit</a>
    </div>

    <div class="grille">
      @for (c of circuits(); track c.id) {
        <a class="carte" [routerLink]="['/circuits', c.id]">
          <span class="nom">{{ c.nom }}</span>
          <span class="infos">{{ c.pays }}@if (c.longueurKm) { · {{ c.longueurKm }} km }</span>

          @if (c.recordPilote) {
            <div class="record">
              <span class="temps violet">{{ c.recordMs | temps }}</span>
              <span class="pastille" [style.background]="c.recordPilote.couleur"></span>
              <span>{{ c.recordPilote.pseudo }}</span>
            </div>
          } @else {
            <div class="record gris">Pas encore de chrono</div>
          }

          <span class="infos petit">{{ c.nbChronos }} chrono(s) · {{ c.nbPilotes }} pilote(s)</span>
        </a>
      } @empty {
        <p class="gris">Aucun circuit. Ajoute-en un dans le garage.</p>
      }
    </div>
  `
})
export class CircuitsPage implements OnInit {
  private api = inject(HotlapService);
  private toast = inject(ToastService);

  circuits = signal<CircuitResume[]>([]);

  ngOnInit() {
    this.api.getCircuitsResume().subscribe({
      next: data => this.circuits.set(data),
      error: e => this.toast.erreur(e)
    });
  }
}
