// État partagé entre l'interface et la scène.
export const ui = {
  /** fiche affichée (index dans D) */
  cur: 0,
  /** une fiche est ouverte */
  open: false,
  /** œuvre survolée à la souris (-1 = aucune) */
  hover: -1,
  /** affichage téléphone (fixé par la scène au redimensionnement) */
  mob: false,
  touring: false,
  entered: false,
  ready: false,
  simpleOn: false,
};
