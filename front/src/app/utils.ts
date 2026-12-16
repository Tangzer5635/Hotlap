// Format de saisie d'un temps : 2:17.905 (minutes:secondes.millièmes)
export const TEMPS_REGEX = /^\d{1,2}:[0-5]\d\.\d{3}$/;

// "2:17.905" -> 137905, null si le format est invalide
export function parseTemps(saisie: string): number | null {
  const m = /^(\d{1,2}):([0-5]\d)\.(\d{3})$/.exec(saisie.trim());
  if (!m) {
    return null;
  }
  return Number(m[1]) * 60000 + Number(m[2]) * 1000 + Number(m[3]);
}

// 137905 -> "2:17.905"
export function formatTemps(ms: number): string {
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const mil = ms % 1000;
  return `${min}:${String(sec).padStart(2, '0')}.${String(mil).padStart(3, '0')}`;
}

// 405 -> "+0.405"
export function formatEcart(ms: number): string {
  return '+' + (ms / 1000).toFixed(3);
}

// Date du jour au format yyyy-mm-dd (en heure locale, pas en UTC)
export function aujourdhui(): string {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}

// Le localStorage peut être indisponible (navigation privée...) : on ne plante jamais dessus
export function lireStockage(cle: string): string | null {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

export function ecrireStockage(cle: string, valeur: string): void {
  try {
    localStorage.setItem(cle, valeur);
  } catch {
    // tant pis
  }
}
