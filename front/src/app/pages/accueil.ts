import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { Dashboard } from '../models';
import { DepuisPipe, JeuPipe, TempsPipe } from '../pipes';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink, TempsPipe, JeuPipe, DepuisPipe],
  template: `
    <section class="hero">
      <h1>HOT<span>LAP</span></h1>
      <p>Tous tes chronos sim racing, classés au millième.</p>
      <div class="hero-actions">
        <a routerLink="/chrono/nouveau" class="btn btn-jaune">+ Saisir un chrono</a>
        <a routerLink="/circuits" class="btn">Voir les circuits</a>
      </div>
    </section>

    @if (dash(); as d) {
      <div class="stats">
        <div><span class="val">{{ d.nbChronos }}</span><span class="lib">Chronos</span></div>
        <div><span class="val">{{ d.nbPilotes }}</span><span class="lib">Pilotes</span></div>
        <div><span class="val">{{ d.nbCircuits }}</span><span class="lib">Circuits</span></div>
        <div><span class="val">{{ d.nbVoitures }}</span><span class="lib">Voitures</span></div>
      </div>

      <div class="deux-colonnes">
        <section>
          <h3>Derniers records battus</h3>
          <ul class="fil">
            @for (c of d.derniersRecords; track c.id) {
              <li [style.border-left-color]="c.pilote.couleur">
                <div>
                  <a class="lien fort" [routerLink]="['/pilotes', c.pilote.id]">{{ c.pilote.pseudo }}</a>
                  <span class="gris"> sur </span>
                  <a class="lien" [routerLink]="['/circuits', c.circuitId]">{{ c.circuit }}</a>
                  <div class="petit gris">{{ c.voiture }} · {{ c.jeu | jeu }} · {{ c.dateTour | depuis }}</div>
                </div>
                <span class="temps violet">{{ c.tempsMs | temps }}</span>
              </li>
            } @empty {
              <li class="vide">Aucun record pour l'instant.</li>
            }
          </ul>
        </section>

        <section>
          <h3>Derniers chronos</h3>
          <ul class="fil">
            @for (c of d.derniersChronos; track c.id) {
              <li [style.border-left-color]="c.pilote.couleur">
                <div>
                  <a class="lien fort" [routerLink]="['/pilotes', c.pilote.id]">{{ c.pilote.pseudo }}</a>
                  <span class="gris"> sur </span>
                  <a class="lien" [routerLink]="['/circuits', c.circuitId]">{{ c.circuit }}</a>
                  <div class="petit gris">{{ c.voiture }} · {{ c.jeu | jeu }} · {{ c.dateTour | depuis }}</div>
                </div>
                <span class="temps">{{ c.tempsMs | temps }}</span>
              </li>
            } @empty {
              <li class="vide">Aucun chrono. <a class="lien" routerLink="/chrono/nouveau">Saisis le premier !</a></li>
            }
          </ul>
        </section>
      </div>
    }
  `
})
export class AccueilPage implements OnInit {
  private api = inject(HotlapService);
  private toast = inject(ToastService);

  dash = signal<Dashboard | null>(null);

  ngOnInit() {
    this.api.getDashboard().subscribe({
      next: d => this.dash.set(d),
      error: e => this.toast.erreur(e)
    });
  }
}
