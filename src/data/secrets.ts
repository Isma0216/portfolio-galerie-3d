// Les 7 secrets du compteur « ★ x / 7 » (prototype l. 270).
export const SECRETS = [
  ['lune', 'Missile sur la lune'],
  ['disco', 'La discothèque'],
  ['dormeur', 'Réveiller le dormeur'],
  ['alien', 'Discuter avec un alien'],
  ['fourche', 'Fourche de Ganado'],
  ['hache', 'Hache de Lee Everett'],
  ['etoile', 'Étoile des Joestar'],
] as const;
export type SecretKey = (typeof SECRETS)[number][0];
export const STORAGE_KEY = 'iz-secrets';
