import { Routes } from '@angular/router';
import { CircuitsPage } from './pages/circuits';
import { LeaderboardPage } from './pages/leaderboard';
import { GaragePage } from './pages/garage';
import { PilotePage } from './pages/pilote';
import { DuelPage } from './pages/duel';

export const routes: Routes = [
  { path: '', component: CircuitsPage },
  { path: 'circuits/:id', component: LeaderboardPage },
  { path: 'garage', component: GaragePage },
  { path: 'pilotes/:id', component: PilotePage },
  { path: 'duel', component: DuelPage },
  { path: '**', redirectTo: '' },
];