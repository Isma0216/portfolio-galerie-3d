/* ===== RÉFÉRENCES : ajoute, modifie ou retire des lignes ici ===== (prototype l. 313–324)
   where : 'mur-gauche' | 'mur-droit' | 'sol'
   z     : distance depuis l'entrée en mètres (les tableaux sont à 10, 16, 22, 29, 35 et 41)
   kind  : 'medaillon' (nom dans un cercle doré) | 'texte' (inscription dorée) | 'image' (src : fichier dans public/logos/, w : largeur en mètres, bg : fond optionnel ex. '#ffffff' pour un logo foncé) */
export interface Ref {
  where: 'mur-gauche' | 'mur-droit' | 'sol';
  z: number;
  kind: 'image' | 'medaillon' | 'texte';
  src?: string; w?: number; bg?: string; frame?: boolean;
  text?: string; color?: string; font?: string; scale?: number; y?: number;
}

export const REFS: Ref[] = [
  { where: 'mur-droit', z: 10, kind: 'image', src: '/logos/imserada.webp', w: 1.5 },
  { where: 'mur-gauche', z: 16, kind: 'image', src: '/logos/acsc92.webp', w: .95 },
  { where: 'mur-droit', z: 22.5, kind: 'image', src: '/logos/impact-academie-92.webp', w: 1 },
  { where: 'mur-gauche', z: 29, kind: 'image', src: '/logos/esgi.webp', w: .95, bg: '#ffffff' },
  { where: 'mur-gauche', z: 27.4, kind: 'texte', text: '↑ ↑ ↓ ↓ ← → ← → B A', color: '#f3ecdd', font: '500 60px Arial', scale: .62, y: 1.05 },
];
