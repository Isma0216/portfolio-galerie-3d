// Réglages globaux (prototype l. 345, 361).
/** l'utilisateur a demandé à réduire les animations */
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** écran tactile (téléphone, tablette) : réglages allégés */
export const coarse = matchMedia('(pointer: coarse)').matches;

/** réglages de performance (étape 3) : lumières réellement calculées et définition minimale */
/** réglage de test dans l'adresse, ex. ?pl=8&sl=8 */
function num(k: string): number | undefined { const v = new URLSearchParams(location.search).get(k); return v === null ? undefined : +v; }
const FULL = new URLSearchParams(location.search).has('full'); // ?full : sans optimisation (pour comparer)
export const QUALITY = {
  /** false avec ?full : ni fusion, ni réserve de lumières, ni définition adaptative */
  optimize: !FULL,
  pointLights: FULL ? 99 : num('pl') ?? (coarse ? 0 : 6),
  spotLights: FULL ? 99 : num('sl') ?? (coarse ? 4 : 6),
  maxDpr: Math.min(devicePixelRatio, coarse ? 1.5 : 2),
  minDpr: coarse ? .75 : 1,
};

/** dimensions du couloir : longueur, largeur, hauteur, z de l'entrée */
export const L = 48, W = 6.4, H = 4.4, Z0 = 8;
