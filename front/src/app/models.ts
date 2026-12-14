export type Jeu = 'ASSETTO_CORSA' | 'FORZA_MOTORSPORT';

export interface Pilote { id: number; pseudo: string; }
export interface Circuit { id: number; nom: string; pays: string; longueurKm: number; }
export interface Voiture { id: number; marque: string; modele: string; categorie: string; }

export interface LeaderboardLigne {
  position: number;
  piloteId: number;
  pilote: string;
  voiture: string;
  jeu: Jeu;
  tempsMs: number;
  ecartMs: number;
  dateTour: string;
}

export interface ChronoCreate {
  piloteId: number;
  circuitId: number;
  voitureId: number;
  tempsMs: number;
  jeu: Jeu;
  dateTour?: string;
}

export interface RecordPilote {
  circuitId: number;
  circuit: string;
  voiture: string;
  tempsMs: number;
  position: number;
  nbPilotes: number;
}

export interface FichePilote {
  id: number;
  pseudo: string;
  nbTours: number;
  nbVictoires: number;
  records: RecordPilote[];
}

export interface Tour {
  id: number;
  dateTour: string;
  tempsMs: number;
  voiture: string;
  jeu: Jeu;
}

export interface ComparaisonLigne {
  circuitId: number;
  circuit: string;
  temps1: number | null;
  temps2: number | null;
}

export interface Comparaison {
  pilote1: string;
  pilote2: string;
  victoires1: number;
  victoires2: number;
  lignes: ComparaisonLigne[];
}