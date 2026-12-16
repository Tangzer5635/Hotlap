import { Routes } from '@angular/router';
import { AccueilPage } from './pages/accueil';
import { CircuitsPage } from './pages/circuits';
import { LeaderboardPage } from './pages/leaderboard';
import { NouveauChronoPage } from './pages/nouveau-chrono';
import { ChampionnatPage } from './pages/championnat';
import { PilotePage } from './pages/pilote';
import { DuelPage } from './pages/duel';
import { GaragePage } from './pages/garage';

export const routes: Routes = [
  { path: '', component: AccueilPage, title: 'Hotlap' },
  { path: 'circuits', component: CircuitsPage, title: 'Circuits · Hotlap' },
  { path: 'circuits/:id', component: LeaderboardPage, title: 'Leaderboard · Hotlap' },
  { path: 'chrono/nouveau', component: NouveauChronoPage, title: 'Nouveau chrono · Hotlap' },
  { path: 'championnat', component: ChampionnatPage, title: 'Championnat · Hotlap' },
  { path: 'pilotes/:id', component: PilotePage, title: 'Pilote · Hotlap' },
  { path: 'duel', component: DuelPage, title: 'Duel · Hotlap' },
  { path: 'garage', component: GaragePage, title: 'Garage · Hotlap' },
  { path: '**', redirectTo: '' }
];
