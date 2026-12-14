import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HotlapService } from '../hotlap.service';
import { Circuit, Jeu, LeaderboardLigne, Pilote, Voiture } from '../models';
import { TempsPipe } from '../temps.pipe';

function parseTemps(saisie: string): number | null {
  const m = /^(\d+):([0-5]\d)\.(\d{3})$/.exec(saisie.trim());
  if (!m) {
    return null;
  }
  return Number(m[1]) * 60000 + Number(m[2]) * 1000 + Number(m[3]);
}

@Component({
  selector: 'app-leaderboard',
  imports: [RouterLink, TempsPipe, ReactiveFormsModule],
  template: `
    <a routerLink="/" class="retour">← Circuits</a>
    <h2>{{ circuit()?.nom }}</h2>

    <div class="filtres">
      <select (change)="changerFiltre('jeu', $any($event.target).value)">
        <option value="">Tous les jeux</option>
        <option value="ASSETTO_CORSA">Assetto Corsa</option>
        <option value="FORZA_MOTORSPORT">Forza Motorsport</option>
      </select>
      <select (change)="changerFiltre('categorie', $any($event.target).value)">
        <option value="">Toutes catégories</option>
        @for (cat of categories(); track cat) {
          <option [value]="cat">{{ cat }}</option>
        }
      </select>
    </div>

    <table class="timing">
      <thead>
        <tr><th>POS</th><th>PILOTE</th><th>VOITURE</th><th>JEU</th><th>TEMPS</th><th>ÉCART</th></tr>
      </thead>
      <tbody>
        @for (l of lignes(); track l.position) {
          <tr [class.p1]="l.position === 1">
            <td class="pos">{{ l.position }}</td>
            <td><a class="lien" [routerLink]="['/pilotes', l.piloteId]">{{ l.pilote }}</a></td>
            <td>{{ l.voiture }}</td>
            <td>{{ l.jeu === 'ASSETTO_CORSA' ? 'AC' : 'FM' }}</td>
            <td class="temps">{{ l.tempsMs | temps }}</td>
            <td class="ecart">{{ l.position === 1 ? '—' : '+' + (l.ecartMs / 1000).toFixed(3) }}</td>
          </tr>
        } @empty {
          <tr><td colspan="6">Aucun chrono avec ces filtres.</td></tr>
        }
      </tbody>
    </table>

    <h3>Nouveau chrono</h3>
    <form class="form-chrono" [formGroup]="form" (ngSubmit)="envoyer()">
      <select formControlName="piloteId">
        <option [ngValue]="null" disabled>Pilote</option>
        @for (p of pilotes(); track p.id) {
          <option [ngValue]="p.id">{{ p.pseudo }}</option>
        }
      </select>

      <select formControlName="voitureId">
        <option [ngValue]="null" disabled>Voiture</option>
        @for (v of voitures(); track v.id) {
          <option [ngValue]="v.id">{{ v.marque }} {{ v.modele }}</option>
        }
      </select>

      <select formControlName="jeu">
        <option value="ASSETTO_CORSA">Assetto Corsa</option>
        <option value="FORZA_MOTORSPORT">Forza Motorsport</option>
      </select>

      <input formControlName="temps" placeholder="2:17.500" />

      <button type="submit" [disabled]="form.invalid">Valider</button>
    </form>

    @if (message()) {
      <p class="message" [class.record]="record()">{{ message() }}</p>
    }
  `
})
export class LeaderboardPage implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(HotlapService);
  private fb = inject(FormBuilder);

  circuitId = 0;
  lignes = signal<LeaderboardLigne[]>([]);
  circuit = signal<Circuit | null>(null);
  pilotes = signal<Pilote[]>([]);
  voitures = signal<Voiture[]>([]);
  message = signal('');
  record = signal(false);

  filtreJeu = signal('');
  filtreCategorie = signal('');

  categories = computed(() => {
    const res: string[] = [];
    for (const v of this.voitures()) {
      if (v.categorie && !res.includes(v.categorie)) {
        res.push(v.categorie);
      }
    }
    return res;
  });

  form = this.fb.group({
    piloteId: [null as number | null, Validators.required],
    voitureId: [null as number | null, Validators.required],
    jeu: ['ASSETTO_CORSA' as Jeu, Validators.required],
    temps: ['', [Validators.required, Validators.pattern(/^\d+:[0-5]\d\.\d{3}$/)]]
  });

  ngOnInit() {
    this.circuitId = Number(this.route.snapshot.paramMap.get('id'));
    this.chargerLeaderboard();
    this.api.getCircuits().subscribe(cs => this.circuit.set(cs.find(c => c.id === this.circuitId) ?? null));
    this.api.getPilotes().subscribe(data => this.pilotes.set(data));
    this.api.getVoitures().subscribe(data => this.voitures.set(data));
  }

  chargerLeaderboard() {
    this.api.getLeaderboard(this.circuitId, this.filtreJeu(), this.filtreCategorie())
      .subscribe(data => this.lignes.set(data));
  }

  changerFiltre(type: 'jeu' | 'categorie', valeur: string) {
    if (type === 'jeu') {
      this.filtreJeu.set(valeur);
    } else {
      this.filtreCategorie.set(valeur);
    }
    this.chargerLeaderboard();
  }

  envoyer() {
    const v = this.form.getRawValue();
    const tempsMs = parseTemps(v.temps ?? '');
    if (tempsMs === null) {
      return;
    }

    const ancienRecord = this.lignes().length > 0 ? this.lignes()[0].tempsMs : null;

    this.api.ajouterChrono({
      piloteId: v.piloteId!,
      circuitId: this.circuitId,
      voitureId: v.voitureId!,
      jeu: v.jeu!,
      tempsMs: tempsMs
    }).subscribe({
      next: () => {
        const estRecord = ancienRecord === null || tempsMs < ancienRecord;
        this.record.set(estRecord);
        this.message.set(estRecord ? 'NOUVEAU RECORD DU CIRCUIT !' : 'Chrono enregistré.');
        this.form.patchValue({ temps: '' });
        this.chargerLeaderboard();
      },
      error: () => {
        this.record.set(false);
        this.message.set("Erreur lors de l'enregistrement.");
      }
    });
  }
}