export type Jeu = 'ASSETTO_CORSA' | 'ASSETTO_CORSA_COMPETIZIONE' | 'FORZA_MOTORSPORT' | 'IRACING';
export type Meteo = 'SEC' | 'PLUIE';

// Libellés affichés pour les enums du back
export const JEUX: { valeur: Jeu; nom: string; court: string }[] = [
  { valeur: 'ASSETTO_CORSA', nom: 'Assetto Corsa', court: 'AC' },
  { valeur: 'ASSETTO_CORSA_COMPETIZIONE', nom: 'AC Competizione', court: 'ACC' },
  { valeur: 'FORZA_MOTORSPORT', nom: 'Forza Motorsport', court: 'FM' },
  { valeur: 'IRACING', nom: 'iRacing', court: 'iR' }
];

export const METEOS: { valeur: Meteo; nom: string; icone: string }[] = [
  { valeur: 'SEC', nom: 'Sec', icone: '☀' },
  { valeur: 'PLUIE', nom: 'Pluie', icone: '🌧' }
];

export interface Pilote { id: number; pseudo: string; numero: number | null; couleur: string; }
export interface Circuit { id: number; nom: string; pays: string; longueurKm: number | null; }
export interface Voiture { id: number; marque: string; modele: string; categorie: string | null; }

export interface CircuitResume {
  id: number;
  nom: string;
  pays: string;
  longueurKm: number | null;
  nbChronos: number;
  nbPilotes: number;
  recordMs: number | null;
  recordPilote: Pilote | null;
}

export interface LeaderboardLigne {
  position: number;
  chronoId: number;
  pilote: Pilote;
  voiture: string;
  categorie: string | null;
  jeu: Jeu;
  meteo: Meteo;
  tempsMs: number;
  ecartMs: number;
  vitesseKmh: number | null;
  dateTour: string;
  commentaire: string | null;
}

export interface ChronoCreate {
  piloteId: number;
  circuitId: number;
  voitureId: number;
  tempsMs: number;
  jeu: Jeu;
  meteo: Meteo;
  dateTour: string;
  commentaire: string;
}

export interface ResultatChrono {
  chronoId: number;
  circuitId: number;
  circuit: string;
  position: number;
  nbPilotes: number;
  recordCircuit: boolean;
  recordPerso: boolean;
  gainMs: number | null;
  ecartRecordMs: number;
}

export interface RecordPilote {
  circuitId: number;
  circuit: string;
  voiture: string;
  jeu: Jeu;
  tempsMs: number;
  position: number;
  nbPilotes: number;
  ecartRecordMs: number;
}

export interface FichePilote {
  pilote: Pilote;
  nbTours: number;
  nbVictoires: number;
  nbPodiums: number;
  points: number;
  records: RecordPilote[];
}

export interface Tour {
  id: number;
  dateTour: string;
  tempsMs: number;
  voiture: string;
  jeu: Jeu;
  meteo: Meteo;
  commentaire: string | null;
}

export interface ComparaisonLigne { circuitId: number; circuit: string; temps1: number | null; temps2: number | null; }

export interface Comparaison {
  pilote1: Pilote;
  pilote2: Pilote;
  victoires1: number;
  victoires2: number;
  lignes: ComparaisonLigne[];
}

export interface ChampionnatLigne {
  position: number;
  pilote: Pilote;
  points: number;
  victoires: number;
  podiums: number;
  circuits: number;
}

export interface ChronoRecent {
  id: number;
  pilote: Pilote;
  circuitId: number;
  circuit: string;
  voiture: string;
  jeu: Jeu;
  tempsMs: number;
  dateTour: string;
}

export interface Dashboard {
  nbChronos: number;
  nbPilotes: number;
  nbCircuits: number;
  nbVoitures: number;
  derniersChronos: ChronoRecent[];
  derniersRecords: ChronoRecent[];
}
