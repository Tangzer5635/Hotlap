import { Pipe, PipeTransform } from '@angular/core';
import { JEUX, Jeu, METEOS, Meteo } from './models';
import { formatEcart, formatTemps } from './utils';

// 137905 -> "2:17.905"
@Pipe({ name: 'temps' })
export class TempsPipe implements PipeTransform {
  transform(ms: number | null | undefined): string {
    return ms === null || ms === undefined ? '—' : formatTemps(ms);
  }
}

// 405 -> "+0.405" ; 0 -> "—"
@Pipe({ name: 'ecart' })
export class EcartPipe implements PipeTransform {
  transform(ms: number | null | undefined): string {
    return !ms ? '—' : formatEcart(ms);
  }
}

// ASSETTO_CORSA -> "AC" (ou "Assetto Corsa" avec | jeu:'long')
@Pipe({ name: 'jeu' })
export class JeuPipe implements PipeTransform {
  transform(jeu: Jeu, format: 'court' | 'long' = 'court'): string {
    const j = JEUX.find(x => x.valeur === jeu);
    if (!j) {
      return jeu;
    }
    return format === 'court' ? j.court : j.nom;
  }
}

// SEC -> "☀"
@Pipe({ name: 'meteo' })
export class MeteoPipe implements PipeTransform {
  transform(meteo: Meteo): string {
    return METEOS.find(m => m.valeur === meteo)?.icone ?? meteo;
  }
}

// "2026-12-10" -> "il y a 4 j"
@Pipe({ name: 'depuis' })
export class DepuisPipe implements PipeTransform {
  transform(dateIso: string): string {
    const [a, m, j] = dateIso.split('-').map(Number);
    const date = new Date(a, m - 1, j);
    const maintenant = new Date();
    const aujourdhui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
    const jours = Math.round((aujourdhui.getTime() - date.getTime()) / 86400000);

    if (jours <= 0) return "aujourd'hui";
    if (jours === 1) return 'hier';
    if (jours < 30) return `il y a ${jours} j`;
    return `${String(j).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}`;
  }
}
