// Rayon depuis la souris / le doigt : œuvres cliquables (prototype l. 878–879).
import * as T from 'three';
import { ui } from '../core/state';
import { w } from '../scene/world';

export const ray = new T.Raycaster();
const m2 = new T.Vector2();

/** oriente le rayon vers le point (x, y) de l'écran */
export function aimRay(x: number, y: number): void {
  m2.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(m2, w.cam);
}

/** index de la fiche sous le pointeur, -1 sinon */
export function pick(x: number, y: number): number {
  if (!ui.entered) return -1;
  aimRay(x, y); const h = ray.intersectObjects(w.hits)[0];
  return h && h.distance < 14 ? h.object.userData.i : -1;
}
