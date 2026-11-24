// Objets partagés entre les modules de la scène (l'ancien « grand bloc » du prototype).
import type * as T from 'three';

export interface Frame { x: number; z: number; s: number; end?: boolean }
export interface Trophy { x: number; z: number; s: number; y: number; obj: T.Object3D; glow: T.Sprite }
export interface Npc { g: T.Group; target: T.Vector3 | null; wait: number; speed: number; phase: number; look: number; lookCam?: boolean; save?: { arms: number[][] } }
export interface Worker { a: T.Group; mode: 'plan' | 'point' | 'plank'; save?: { ry: number; az: number[] } }
export interface Special { kind: 'power' | 'ball' | 'photo'; n: Npc; [k: string]: any }
export interface Pic { c: HTMLCanvasElement; g: CanvasRenderingContext2D; t: T.CanvasTexture }

export interface World {
  renderer: T.WebGLRenderer;
  scene: T.Scene;
  cam: T.PerspectiveCamera;
  /** matériau or partagé par toutes les dorures */
  gold: T.MeshStandardMaterial;
  glowT: T.Texture;
  /** œuvres (6 tableaux + mur du fond) */
  Fz: Frame[];
  /** trophées des références */
  XF: Trophy[];
  /** zones cliquables : userData.i = index de fiche */
  hits: T.Mesh[];
  /** spots des tableaux */
  spots: T.SpotLight[];
  pics: Pic[];
  drawPic: (i: number, t: number) => void;
  sconces: { glow: T.Sprite; wash: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>; base: number }[];
  lampLights: T.PointLight[];
  rug: T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial>;
  npcs: Npc[];
  workers: Worker[];
  special: Special[];
  /** temps écoulé (s), pas de temps, numéro d'image */
  t: number; dt: number; fr: number;
  /** discothèque en cours : secondes restantes */
  disco: number;
  /** position de la caméra (lissée) et oscillation de marche */
  camPos: T.Vector3;
  bob: number;
}

/** objet unique rempli au fil de init() */
export const w = { t: 0, dt: 0, fr: 0, disco: 0, bob: 0 } as World;

/** horloge : démarre au premier appel, comme THREE.Clock (dépréciée en r183) */
let t0 = -1;
export function elapsed(): number {
  const now = performance.now() / 1000;
  if (t0 < 0) t0 = now;
  return now - t0;
}

export const tick = () => new Promise<void>(r => setTimeout(r, 0));
