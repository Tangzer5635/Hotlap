import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HotlapService } from '../hotlap.service';
import { Circuit, Pilote, Voiture } from '../models';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-garage',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>Garage</h2>
    @if (erreur()) { <p class="message erreur">{{ erreur() }}</p> }

    <div class="garage">
      <section>
        <h3>Pilotes</h3>
<ul>@for (p of pilotes(); track p.id) { <li><a class="lien" [routerLink]="['/pilotes', p.id]">{{ p.pseudo }}</a></li> }</ul>        <form class="form-chrono" [formGroup]="formPilote" (ngSubmit)="ajouterPilote()">
          <input formControlName="pseudo" placeholder="Pseudo" />
          <button [disabled]="formPilote.invalid">+</button>
        </form>
      </section>

      <section>
        <h3>Circuits</h3>
        <ul>@for (c of circuits(); track c.id) { <li>{{ c.nom }} <span>{{ c.pays }}</span></li> }</ul>
        <form class="form-chrono" [formGroup]="formCircuit" (ngSubmit)="ajouterCircuit()">
          <input formControlName="nom" placeholder="Nom" />
          <input formControlName="pays" placeholder="Pays" />
          <input formControlName="longueurKm" type="number" step="0.001" placeholder="km" />
          <button [disabled]="formCircuit.invalid">+</button>
        </form>
      </section>

      <section>
        <h3>Voitures</h3>
        <ul>@for (v of voitures(); track v.id) { <li>{{ v.marque }} {{ v.modele }} <span>{{ v.categorie }}</span></li> }</ul>
        <form class="form-chrono" [formGroup]="formVoiture" (ngSubmit)="ajouterVoiture()">
          <input formControlName="marque" placeholder="Marque" />
          <input formControlName="modele" placeholder="Modèle" />
          <input formControlName="categorie" placeholder="GT3, F1..." />
          <button [disabled]="formVoiture.invalid">+</button>
        </form>
      </section>
    </div>
  `
})
export class GaragePage implements OnInit {
  private api = inject(HotlapService);
  private fb = inject(FormBuilder);

  pilotes = signal<Pilote[]>([]);
  circuits = signal<Circuit[]>([]);
  voitures = signal<Voiture[]>([]);
  erreur = signal('');

  formPilote = this.fb.nonNullable.group({
    pseudo: ['', Validators.required]
  });
formCircuit = this.fb.group({
    nom: ['', Validators.required],
    pays: [''],
    longueurKm: [null as number | null, Validators.min(0.1)]
  });
  formVoiture = this.fb.nonNullable.group({
    marque: ['', Validators.required],
    modele: ['', Validators.required],
    categorie: ['']
  });

  ngOnInit() {
    this.api.getPilotes().subscribe(d => this.pilotes.set(d));
    this.api.getCircuits().subscribe(d => this.circuits.set(d));
    this.api.getVoitures().subscribe(d => this.voitures.set(d));
  }

  ajouterPilote() {
    this.erreur.set('');
    this.api.ajouterPilote(this.formPilote.getRawValue()).subscribe({
      next: p => {
        this.pilotes.update(liste => [...liste, p]);
        this.formPilote.reset();
      },
      error: e => this.erreur.set(e.status === 409 ? 'Ce pseudo existe déjà.' : 'Erreur serveur.')
    });
  }

  ajouterCircuit() {
    this.erreur.set('');
    const v = this.formCircuit.getRawValue();
    this.api.ajouterCircuit({ nom: v.nom!, pays: v.pays ?? '', longueurKm: v.longueurKm! }).subscribe({      next: c => {
        this.circuits.update(liste => [...liste, c]);
        this.formCircuit.reset();
      },
      error: () => this.erreur.set('Erreur serveur.')
    });
  }

  ajouterVoiture() {
    this.erreur.set('');
    this.api.ajouterVoiture(this.formVoiture.getRawValue()).subscribe({
      next: v => {
        this.voitures.update(liste => [...liste, v]);
        this.formVoiture.reset();
      },
      error: () => this.erreur.set('Erreur serveur.')
    });
  }
}