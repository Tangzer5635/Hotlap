import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HotlapService } from '../hotlap.service';
import { ToastService } from '../toast.service';
import { Circuit, Pilote, Voiture } from '../models';

const COULEUR_DEFAUT = '#ffd400';

@Component({
  selector: 'app-garage',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>Garage</h2>
    <p class="gris petit">Supprimer un pilote, un circuit ou une voiture supprime aussi les chronos associés.</p>

    <div class="garage">
      <!-- ===================== PILOTES ===================== -->
      <section class="panneau">
        <h3>Pilotes <span class="gris">({{ pilotes().length }})</span></h3>
        <ul class="liste">
          @for (p of pilotes(); track p.id) {
            <li [class.en-edition]="editPilote() === p.id">
              <span class="numero" [style.background]="p.couleur">{{ p.numero ?? '–' }}</span>
              <a class="lien" [routerLink]="['/pilotes', p.id]">{{ p.pseudo }}</a>
              <span class="actions-ligne">
                <button class="icone" title="Modifier" (click)="editerPilote(p)">✎</button>
                <button class="icone" title="Supprimer" (click)="supprimerPilote(p)">✕</button>
              </span>
            </li>
          }
        </ul>
        <form class="formulaire" [formGroup]="formPilote" (ngSubmit)="enregistrerPilote()">
          <input formControlName="pseudo" placeholder="Pseudo" maxlength="20" />
          <div class="ligne-form">
            <input formControlName="numero" type="number" placeholder="N°" min="0" max="999" />
            <input formControlName="couleur" type="color" title="Couleur du pilote" />
          </div>
          <div class="ligne-form">
            <button class="btn btn-jaune" [disabled]="formPilote.invalid">{{ editPilote() ? 'Modifier' : 'Ajouter' }}</button>
            @if (editPilote()) { <button type="button" class="btn" (click)="annulerPilote()">Annuler</button> }
          </div>
        </form>
      </section>

      <!-- ===================== CIRCUITS ===================== -->
      <section class="panneau">
        <h3>Circuits <span class="gris">({{ circuits().length }})</span></h3>
        <ul class="liste">
          @for (c of circuits(); track c.id) {
            <li [class.en-edition]="editCircuit() === c.id">
              <a class="lien" [routerLink]="['/circuits', c.id]">{{ c.nom }}</a>
              <span class="gris petit">{{ c.pays }}</span>
              <span class="actions-ligne">
                <button class="icone" title="Modifier" (click)="editerCircuit(c)">✎</button>
                <button class="icone" title="Supprimer" (click)="supprimerCircuit(c)">✕</button>
              </span>
            </li>
          }
        </ul>
        <form class="formulaire" [formGroup]="formCircuit" (ngSubmit)="enregistrerCircuit()">
          <input formControlName="nom" placeholder="Nom" />
          <div class="ligne-form">
            <input formControlName="pays" placeholder="Pays" />
            <input formControlName="longueurKm" type="number" step="0.001" placeholder="km" />
          </div>
          <div class="ligne-form">
            <button class="btn btn-jaune" [disabled]="formCircuit.invalid">{{ editCircuit() ? 'Modifier' : 'Ajouter' }}</button>
            @if (editCircuit()) { <button type="button" class="btn" (click)="annulerCircuit()">Annuler</button> }
          </div>
        </form>
      </section>

      <!-- ===================== VOITURES ===================== -->
      <section class="panneau">
        <h3>Voitures <span class="gris">({{ voitures().length }})</span></h3>
        <ul class="liste">
          @for (v of voitures(); track v.id) {
            <li [class.en-edition]="editVoiture() === v.id">
              <span>{{ v.marque }} {{ v.modele }}</span>
              @if (v.categorie) { <span class="badge">{{ v.categorie }}</span> }
              <span class="actions-ligne">
                <button class="icone" title="Modifier" (click)="editerVoiture(v)">✎</button>
                <button class="icone" title="Supprimer" (click)="supprimerVoiture(v)">✕</button>
              </span>
            </li>
          }
        </ul>
        <form class="formulaire" [formGroup]="formVoiture" (ngSubmit)="enregistrerVoiture()">
          <div class="ligne-form">
            <input formControlName="marque" placeholder="Marque" />
            <input formControlName="modele" placeholder="Modèle" />
          </div>
          <input formControlName="categorie" placeholder="Catégorie : GT3, F1, TOURISME…" />
          <div class="ligne-form">
            <button class="btn btn-jaune" [disabled]="formVoiture.invalid">{{ editVoiture() ? 'Modifier' : 'Ajouter' }}</button>
            @if (editVoiture()) { <button type="button" class="btn" (click)="annulerVoiture()">Annuler</button> }
          </div>
        </form>
      </section>
    </div>
  `
})
export class GaragePage implements OnInit {
  private api = inject(HotlapService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  pilotes = signal<Pilote[]>([]);
  circuits = signal<Circuit[]>([]);
  voitures = signal<Voiture[]>([]);

  // id de l'élément en cours de modification (null = mode ajout)
  editPilote = signal<number | null>(null);
  editCircuit = signal<number | null>(null);
  editVoiture = signal<number | null>(null);

  formPilote = this.fb.group({
    pseudo: ['', [Validators.required, Validators.maxLength(20)]],
    numero: [null as number | null, [Validators.min(0), Validators.max(999)]],
    couleur: [COULEUR_DEFAUT]
  });

  formCircuit = this.fb.group({
    nom: ['', Validators.required],
    pays: [''],
    longueurKm: [null as number | null, Validators.min(0.1)]
  });

  formVoiture = this.fb.group({
    marque: ['', Validators.required],
    modele: ['', Validators.required],
    categorie: ['']
  });

  ngOnInit() {
    this.chargerPilotes();
    this.chargerCircuits();
    this.chargerVoitures();
  }

  private chargerPilotes() { this.api.getPilotes().subscribe(d => this.pilotes.set(d)); }
  private chargerCircuits() { this.api.getCircuits().subscribe(d => this.circuits.set(d)); }
  private chargerVoitures() { this.api.getVoitures().subscribe(d => this.voitures.set(d)); }

  // ===================== PILOTES =====================

  editerPilote(p: Pilote) {
    this.editPilote.set(p.id);
    this.formPilote.setValue({ pseudo: p.pseudo, numero: p.numero, couleur: p.couleur ?? COULEUR_DEFAUT });
  }

  annulerPilote() {
    this.editPilote.set(null);
    this.formPilote.reset({ pseudo: '', numero: null, couleur: COULEUR_DEFAUT });
  }

  enregistrerPilote() {
    const v = this.formPilote.getRawValue();
    const data = { pseudo: v.pseudo ?? '', numero: v.numero ?? null, couleur: v.couleur ?? COULEUR_DEFAUT };
    const id = this.editPilote();
    const requete = id ? this.api.modifierPilote(id, data) : this.api.creerPilote(data);

    requete.subscribe({
      next: p => {
        this.toast.afficher(id ? `${p.pseudo} modifié` : `${p.pseudo} ajouté`, 'succes');
        this.annulerPilote();
        this.chargerPilotes();
      },
      error: e => this.toast.erreur(e)
    });
  }

  supprimerPilote(p: Pilote) {
    if (!confirm(`Supprimer ${p.pseudo} ? Tous ses chronos seront supprimés aussi.`)) {
      return;
    }
    this.api.supprimerPilote(p.id).subscribe({
      next: () => {
        this.toast.afficher(`${p.pseudo} supprimé`, 'info');
        if (this.editPilote() === p.id) this.annulerPilote();
        this.chargerPilotes();
      },
      error: e => this.toast.erreur(e)
    });
  }

  // ===================== CIRCUITS =====================

  editerCircuit(c: Circuit) {
    this.editCircuit.set(c.id);
    this.formCircuit.setValue({ nom: c.nom, pays: c.pays ?? '', longueurKm: c.longueurKm });
  }

  annulerCircuit() {
    this.editCircuit.set(null);
    this.formCircuit.reset({ nom: '', pays: '', longueurKm: null });
  }

  enregistrerCircuit() {
    const v = this.formCircuit.getRawValue();
    const data = { nom: v.nom ?? '', pays: v.pays ?? '', longueurKm: v.longueurKm ?? null };
    const id = this.editCircuit();
    const requete = id ? this.api.modifierCircuit(id, data) : this.api.creerCircuit(data);

    requete.subscribe({
      next: c => {
        this.toast.afficher(id ? `${c.nom} modifié` : `${c.nom} ajouté`, 'succes');
        this.annulerCircuit();
        this.chargerCircuits();
      },
      error: e => this.toast.erreur(e)
    });
  }

  supprimerCircuit(c: Circuit) {
    if (!confirm(`Supprimer ${c.nom} ? Tous les chronos de ce circuit seront supprimés aussi.`)) {
      return;
    }
    this.api.supprimerCircuit(c.id).subscribe({
      next: () => {
        this.toast.afficher(`${c.nom} supprimé`, 'info');
        if (this.editCircuit() === c.id) this.annulerCircuit();
        this.chargerCircuits();
      },
      error: e => this.toast.erreur(e)
    });
  }

  // ===================== VOITURES =====================

  editerVoiture(v: Voiture) {
    this.editVoiture.set(v.id);
    this.formVoiture.setValue({ marque: v.marque, modele: v.modele, categorie: v.categorie ?? '' });
  }

  annulerVoiture() {
    this.editVoiture.set(null);
    this.formVoiture.reset({ marque: '', modele: '', categorie: '' });
  }

  enregistrerVoiture() {
    const v = this.formVoiture.getRawValue();
    const data = { marque: v.marque ?? '', modele: v.modele ?? '', categorie: v.categorie || null };
    const id = this.editVoiture();
    const requete = id ? this.api.modifierVoiture(id, data) : this.api.creerVoiture(data);

    requete.subscribe({
      next: voiture => {
        this.toast.afficher(`${voiture.marque} ${voiture.modele} ${id ? 'modifiée' : 'ajoutée'}`, 'succes');
        this.annulerVoiture();
        this.chargerVoitures();
      },
      error: e => this.toast.erreur(e)
    });
  }

  supprimerVoiture(v: Voiture) {
    if (!confirm(`Supprimer ${v.marque} ${v.modele} ? Tous les chronos avec cette voiture seront supprimés aussi.`)) {
      return;
    }
    this.api.supprimerVoiture(v.id).subscribe({
      next: () => {
        this.toast.afficher(`${v.marque} ${v.modele} supprimée`, 'info');
        if (this.editVoiture() === v.id) this.annulerVoiture();
        this.chargerVoitures();
      },
      error: e => this.toast.erreur(e)
    });
  }
}
