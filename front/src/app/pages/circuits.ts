import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { Circuit } from '../models';

@Component({
  selector: 'app-circuits',
  imports: [RouterLink],
  template: `
    <h2>Circuits</h2>
    <div class="grille">
      @for (c of circuits(); track c.id) {
        <a class="carte" [routerLink]="['/circuits', c.id]">
          <span class="nom">{{ c.nom }}</span>
          <span class="infos">{{ c.pays }} · {{ c.longueurKm }} km</span>
        </a>
      } @empty {
        <p>Aucun circuit.</p>
      }
    </div>
  `
})
export class CircuitsPage implements OnInit {
  private api = inject(HotlapService);
  circuits = signal<Circuit[]>([]);

  ngOnInit() {
    this.api.getCircuits().subscribe(data => this.circuits.set(data));
  }
}