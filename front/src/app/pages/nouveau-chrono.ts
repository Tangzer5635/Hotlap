import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { Circuit, JEUX, Jeu, METEOS, Meteo, Pilote, ResultatChrono, Voiture } from '../models';
import { EcartPipe } from '../pipes';
import { TEMPS_REGEX, aujourdhui, ecrireStockage, lireStockage, parseTemps } from '../utils';

const CLE_MEMOIRE = 'hotlap.derniereSaisie';

@Component({
  selector: 'app-nouveau-chrono',
  imports: [ReactiveFormsModule, RouterLink, EcartPipe],
  template: `
    <h2>Nouveau chrono</h2>

    @if (pret() && pilotes().length === 0) {
      <p class="gris">Il faut au moins un pilote, un circuit et une voiture.
        <a class="lien" routerLink="/garage">Direction le garage</a>.</p>
    }

    <div class="saisie">
      <form class="panneau formulaire" [formGroup]="form" (ngSubmit)="envoyer()">
        <label>Pilote
          <select formControlName="piloteId">
            <option [ngValue]="null" disabled>Choisir…</option>
            @for (p of pilotes(); track p.id) { <option [ngValue]="p.id">{{ p.pseudo }}</option> }
          </select>
        </label>

        <label>Circuit
          <select formControlName="circuitId">
            <option [ngValue]="null" disabled>Choisir…</option>
            @for (c of circuits(); track c.id) { <option [ngValue]="c.id">{{ c.nom }}</option> }
          </select>
        </label>

        <label>Voiture
          <select formControlName="voitureId">
            <option [ngValue]="null" disabled>Choisir…</option>
            @for (v of voitures(); track v.id) {
              <option [ngValue]="v.id">{{ v.marque }} {{ v.modele }}@if (v.categorie) { ({{ v.categorie }}) }</option>
            }
          </select>
        </label>

        <div class="ligne-form">
          <label>Jeu
            <select formControlName="jeu">
              @for (j of jeux; track j.valeur) { <option [value]="j.valeur">{{ j.nom }}</option> }
            </select>
          </label>
          <label>Météo
            <select formControlName="meteo">
              @for (m of meteos; track m.valeur) { <option [value]="m.valeur">{{ m.icone }} {{ m.nom }}</option> }
            </select>
          </label>
        </div>

        <div class="ligne-form">
          <label>Temps
            <input class="input-temps" formControlName="temps" placeholder="2:17.500" autocomplete="off" />
          </label>
          <label>Date
            <input type="date" formControlName="dateTour" [max]="today" />
          </label>
        </div>
        @if (form.controls.temps.touched && form.controls.temps.invalid) {
          <p class="aide erreur">Format attendu : m:ss.mmm (ex : 2:17.500)</p>
        }

        <label>Commentaire (optionnel)
          <input formControlName="commentaire" placeholder="Réglages, conditions, ressenti…" maxlength="255" />
        </label>

        <button type="submit" class="btn btn-jaune" [disabled]="form.invalid || envoi()">
          {{ envoi() ? 'Envoi…' : 'Enregistrer le chrono' }}
        </button>
      </form>

      @if (resultat(); as r) {
        <div class="panneau resultat" [class.est-record]="r.recordCircuit">
          @if (r.recordCircuit) {
            <div class="bandeau bandeau-violet">NOUVEAU RECORD DU CIRCUIT</div>
          } @else if (r.recordPerso) {
            <div class="bandeau bandeau-vert">
              RECORD PERSO @if (r.gainMs) { -{{ (r.gainMs / 1000).toFixed(3) }} }
            </div>
          }
          <div class="grosse-pos">P{{ r.position }}<span class="gris">/{{ r.nbPilotes }}</span></div>
          <p>sur {{ r.circuit }}</p>
          @if (!r.recordCircuit) {
            <p class="gris">{{ r.ecartRecordMs | ecart }} du record</p>
          }
          <a class="btn" [routerLink]="['/circuits', r.circuitId]">Voir le classement</a>
        </div>
      }
    </div>
  `
})
export class NouveauChronoPage implements OnInit {
  private api = inject(HotlapService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  // Query params optionnels : /chrono/nouveau?circuitId=3&piloteId=1
  circuitId = input<string>();
  piloteId = input<string>();

  readonly jeux = JEUX;
  readonly meteos = METEOS;
  readonly today = aujourdhui();

  pilotes = signal<Pilote[]>([]);
  circuits = signal<Circuit[]>([]);
  voitures = signal<Voiture[]>([]);
  pret = signal(false);
  envoi = signal(false);
  resultat = signal<ResultatChrono | null>(null);

  form = this.fb.group({
    piloteId: [null as number | null, Validators.required],
    circuitId: [null as number | null, Validators.required],
    voitureId: [null as number | null, Validators.required],
    jeu: ['ASSETTO_CORSA' as Jeu, Validators.required],
    meteo: ['SEC' as Meteo, Validators.required],
    temps: ['', [Validators.required, Validators.pattern(TEMPS_REGEX)]],
    dateTour: [this.today, Validators.required],
    commentaire: ['', Validators.maxLength(255)]
  });

  ngOnInit() {
    forkJoin({
      pilotes: this.api.getPilotes(),
      circuits: this.api.getCircuits(),
      voitures: this.api.getVoitures()
    }).subscribe({
      next: data => {
        this.pilotes.set(data.pilotes);
        this.circuits.set(data.circuits);
        this.voitures.set(data.voitures);
        this.preremplir();
        this.pret.set(true);
      },
      error: e => this.toast.erreur(e)
    });
  }

  // On reprend la dernière saisie (pilote, voiture, jeu...), puis les query params qui sont prioritaires
  private preremplir() {
    const memoire = lireStockage(CLE_MEMOIRE);
    if (memoire) {
      try {
        this.form.patchValue(JSON.parse(memoire));
      } catch {
        // mémoire corrompue : on ignore
      }
    }
    if (this.circuitId()) {
      this.form.patchValue({ circuitId: Number(this.circuitId()) });
    }
    if (this.piloteId()) {
      this.form.patchValue({ piloteId: Number(this.piloteId()) });
    }
  }

  envoyer() {
    const v = this.form.getRawValue();
    const tempsMs = parseTemps(v.temps ?? '');
    if (tempsMs === null || this.form.invalid) {
      return;
    }

    this.envoi.set(true);
    this.api.ajouterChrono({
      piloteId: v.piloteId!,
      circuitId: v.circuitId!,
      voitureId: v.voitureId!,
      jeu: v.jeu!,
      meteo: v.meteo!,
      tempsMs,
      dateTour: v.dateTour!,
      commentaire: v.commentaire ?? ''
    }).subscribe({
      next: r => {
        this.envoi.set(false);
        this.resultat.set(r);
        if (r.recordCircuit) {
          this.toast.afficher(`Record du circuit sur ${r.circuit} !`, 'record');
        } else if (r.recordPerso) {
          this.toast.afficher('Nouveau record perso !', 'succes');
        } else {
          this.toast.afficher('Chrono enregistré', 'info');
        }
        ecrireStockage(CLE_MEMOIRE, JSON.stringify({
          piloteId: v.piloteId, circuitId: v.circuitId, voitureId: v.voitureId, jeu: v.jeu, meteo: v.meteo
        }));
        this.form.patchValue({ temps: '', commentaire: '' });
        this.form.controls.temps.markAsUntouched();
      },
      error: e => {
        this.envoi.set(false);
        this.toast.erreur(e);
      }
    });
  }
}
