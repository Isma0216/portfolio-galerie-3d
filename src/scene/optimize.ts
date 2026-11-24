/* Optimisations sans changer la mise en scène (étape 3).
   1. mergeStatic : les objets fixes qui partagent un matériau (dorures, moulures, cadres, appliques, pots…)
      sont fusionnés en un seul maillage par matériau → des centaines d'appels de dessin en moins.
   2. LightPool : le shader ne calcule plus que quelques lumières (les plus utiles autour du visiteur) au lieu
      de toutes. Les lumières d'origine restent pilotées par le code ; la réserve recopie les plus proches,
      avec un fondu pour éviter les sauts. Le nombre de lumières reste constant (pas de recompilation).
   Avec des lightmaps Blender (bakedLights), les lumières fixes déjà cuites ne sont plus calculées du tout.
   3. AdaptiveDpr : si la machine n'arrive pas à suivre, la définition baisse un peu (et remonte si possible). */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** marque un objet (et ses enfants) comme animé : il ne sera jamais fusionné */
export const markDynamic = (o: T.Object3D) => { o.userData.dynamic = true; };

function isDynamic(o: T.Object3D | null): boolean {
  for (; o; o = o.parent) if (o.userData.dynamic || o.userData.b) return true; // userData.b = alien
  return false;
}

export function mergeStatic(scene: T.Scene): { before: number; after: number } {
  scene.updateMatrixWorld(true);
  const groups = new Map<string, T.Mesh[]>();
  let before = 0;
  scene.traverse(o => {
    const m = o as T.Mesh;
    if (!m.isMesh || Array.isArray(m.material) || m.userData.i !== undefined || !m.visible || isDynamic(m)) return;
    before++;
    const g = m.geometry, key = (m.material as T.Material).uuid + '|' + (g.index ? 'i' : 'n') + '|' + Object.keys(g.attributes).sort().join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(m);
  });
  let removed = 0;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const geos = list.map(m => { const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); g.morphAttributes = {}; return g; });
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    const mat = list[0].material as T.Material, mesh = new T.Mesh(merged, mat); mesh.name = 'fusion:' + (mat.name || mat.type);
    mesh.matrixAutoUpdate = false; scene.add(mesh);
    list.forEach(m => { m.removeFromParent(); m.geometry.dispose(); });
    geos.forEach(g => g.dispose());
    removed += list.length - 1;
  }
  return { before, after: before - removed };
}

interface Slot<L extends T.PointLight | T.SpotLight> { light: L; src: L | null; fade: number }

export class LightPool {
  private points: Slot<T.PointLight>[] = [];
  private spots: Slot<T.SpotLight>[] = [];
  private srcPoints: T.PointLight[] = [];
  private srcSpots: T.SpotLight[] = [];
  private v = new T.Vector3();

  /** retire les lumières ponctuelles et spots de la scène et crée la réserve */
  constructor(scene: T.Scene, nPoints: number, nSpots: number, skipBaked = false) {
    scene.children.slice().forEach(o => {
      if ((o as T.Light).isLight && skipBaked && o.userData.baked) { scene.remove(o); return; } // déjà cuite dans les lightmaps
      if ((o as T.SpotLight).isSpotLight) { this.srcSpots.push(o as T.SpotLight); scene.remove(o); }
      else if ((o as T.PointLight).isPointLight) { this.srcPoints.push(o as T.PointLight); scene.remove(o); }
    });
    nPoints = Math.min(nPoints, this.srcPoints.length); nSpots = Math.min(nSpots, this.srcSpots.length);
    for (let i = 0; i < nPoints; i++) { const l = new T.PointLight(0xffffff, 0, 1, 1); scene.add(l); this.points.push({ light: l, src: null, fade: 0 }); }
    for (let i = 0; i < nSpots; i++) { const l = new T.SpotLight(0xffffff, 0, 1, .5, 0, 1); scene.add(l, l.target); this.spots.push({ light: l, src: null, fade: 0 }); }
  }

  get counts() { return { sources: this.srcPoints.length + this.srcSpots.length, actives: this.points.length + this.spots.length }; }

  /** importance d'une lumière pour le visiteur : intensité × proximité du point regardé */
  private score(l: T.PointLight | T.SpotLight, focus: T.Vector3): number {
    if (l.intensity <= .001) return 0;
    const d = l.position.distanceTo(focus), r = l.distance || 20;
    return l.intensity * Math.max(0, 1 - Math.max(0, d - r) / 18) / (1 + d * d / (r * r));
  }

  private assign<L extends T.PointLight | T.SpotLight>(slots: Slot<L>[], srcs: L[], focus: T.Vector3, dt: number): void {
    if (!slots.length) return;
    const ranked = srcs.map(s => ({ s, k: this.score(s, focus) })).filter(o => o.k > 0).sort((a, b) => b.k - a.k).slice(0, slots.length).map(o => o.s);
    const step = dt / .35;
    for (const sl of slots) {
      if (sl.src && !ranked.includes(sl.src)) { sl.fade -= step; if (sl.fade <= 0) { sl.fade = 0; sl.src = null; } }
      else if (sl.src) sl.fade = Math.min(1, sl.fade + step);
    }
    for (const s of ranked) {
      if (slots.some(sl => sl.src === s)) continue;
      const free = slots.find(sl => !sl.src); if (!free) break;
      free.src = s; free.fade = 0;
    }
    for (const sl of slots) {
      const l = sl.light, s = sl.src;
      if (!s) { l.intensity = 0; continue; }
      l.color.copy(s.color); l.intensity = s.intensity * sl.fade; l.distance = s.distance; l.decay = s.decay; l.position.copy(s.position);
      if ((s as T.SpotLight).isSpotLight) {
        const ls = l as T.SpotLight, ss = s as T.SpotLight; ls.angle = ss.angle; ls.penumbra = ss.penumbra;
        ss.target.updateMatrixWorld(); ls.target.position.setFromMatrixPosition(ss.target.matrixWorld);
      }
    }
  }

  update(cam: T.Camera, dt: number): void {
    // point regardé : 4 m devant la caméra
    const focus = this.v.set(0, 0, -4).applyQuaternion(cam.quaternion).add(cam.position);
    this.assign(this.points, this.srcPoints, focus, dt);
    this.assign(this.spots, this.srcSpots, focus, dt);
  }
}

export class AdaptiveDpr {
  private acc = 0; private n = 0; private lastChange = 0; private drops = 0; private dpr: number;
  constructor(private renderer: T.WebGLRenderer, private max: number, private min: number) { this.dpr = max; }
  /** à appeler à chaque image avec la durée de l'image (ms) */
  frame(ms: number, now: number): void {
    if (ms > 250) return; // onglet en arrière-plan, chargement…
    this.acc += ms; this.n++;
    if (this.n < 90) return;
    const avg = this.acc / this.n; this.acc = 0; this.n = 0;
    if (now - this.lastChange < 2500) return;
    if (avg > 24 && this.dpr > this.min) { this.set(Math.max(this.min, this.dpr - .25), now); this.drops++; }
    else if (avg < 17.5 && this.dpr < this.max && this.drops < 3) this.set(Math.min(this.max, this.dpr + .25), now);
  }
  private set(v: number, now: number): void {
    this.dpr = v; this.lastChange = now;
    const s = this.renderer.getSize(new T.Vector2()); this.renderer.setPixelRatio(v); this.renderer.setSize(s.x, s.y, false);
  }
}
