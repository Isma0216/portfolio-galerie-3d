/* Registre des « pièces » remplaçables par des modèles Blender (étape 4).
   Chaque pièce regroupe des objets générés par le code. Quand un modèle glTF de même nom est déclaré
   dans public/models/manifest.json et se charge correctement, il remplace ces objets ;
   sinon les objets du code restent affichés (secours). */
import type * as T from 'three';

export const PART_NAMES = ['couloir', 'cadres', 'appliques', 'lampes-tableaux', 'chantier', 'fontaine', 'banc', 'pots', 'trophees'] as const;
export type PartName = (typeof PART_NAMES)[number];

const registry = new Map<PartName, T.Object3D[]>();

export function part(name: PartName, ...objs: T.Object3D[]): void {
  if (!registry.has(name)) registry.set(name, []);
  registry.get(name)!.push(...objs);
}
export const partObjects = (name: PartName) => registry.get(name) ?? [];
