// Réglages globaux (prototype l. 345, 361).
/** l'utilisateur a demandé à réduire les animations */
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** écran tactile (téléphone, tablette) : réglages allégés */
export const coarse = matchMedia('(pointer: coarse)').matches;

/** dimensions du couloir : longueur, largeur, hauteur, z de l'entrée */
export const L = 48, W = 6.4, H = 4.4, Z0 = 8;
