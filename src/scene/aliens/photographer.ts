// Alien photographe : flash faible (aucun flash si « réduire les animations »), photographie parfois le visiteur (prototype l. 733–739, 795–803).
import * as T from 'three';
import { Z0, coarse, reduce } from '../../config';
import { ui } from '../../core/state';
import { AU, sfx } from '../../audio/engine';
import { w } from '../world';
import { alien, parts } from './alien';

let flashL: T.PointLight | null = null;

export function buildPhotographer(): void {
  const a = alien(0x6a5a78);
  const box = new T.Mesh(new T.BoxGeometry(.2, .13, .1), new T.MeshStandardMaterial({ color: 0x111, metalness: .5 })); box.position.set(0, 1.05, .34); parts(a).b.add(box);
  const lens = new T.Mesh(new T.CylinderGeometry(.04, .04, .06, 16), new T.MeshStandardMaterial({ color: 0x222, metalness: .8 })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.05, .41); parts(a).b.add(lens);
  parts(a).arms.forEach((p, k) => { p.rotation.x = -1.3; p.rotation.z = (k ? 1 : -1) * .35; });
  const fl = new T.Sprite(new T.SpriteMaterial({ map: w.glowT, color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); fl.position.set(0, 1.1, .45); fl.scale.setScalar(1.2); parts(a).b.add(fl);
  if (!coarse) { flashL = new T.PointLight(0xffffff, 0, 6, 2); w.scene.add(flashL); }
  w.scene.add(a); a.position.set(1.8, 0, Z0 - 30);
  const n = { g: a, target: null, wait: 2, speed: .45, phase: 4.2, look: 3 }; w.npcs.push(n); w.special.push({ kind: 'photo', n, fl, next: 3 });
}

export function updPhotographer(t: number): void {
  w.special.forEach(sp => {
    if (sp.kind !== 'photo') return;
    const n = sp.n, m = sp.fl.material as T.SpriteMaterial;
    // flash doux : montée et descente progressives, intensité faible
    const fe = t - (sp.ft || -9), env2 = fe < 0 || fe > .55 ? 0 : fe < .12 ? fe / .12 : 1 - (fe - .12) / .43, peak = reduce ? 0 : .3;
    m.opacity = env2 * peak; sp.fl.scale.setScalar(.8); if (flashL) flashL.intensity = env2 * (reduce ? 0 : 1.1);
    const dCam = n.g.position.distanceTo(w.camPos);
    if (!n.lookCam && ui.entered && w.disco <= 0 && dCam < 7.5 && dCam > 2.2 && t > (sp.nextUs || 14)) { sp.nextUs = t + 14 + Math.random() * 10; n.lookCam = true; n.target = null; n.wait = 2.6; sp.usShot = t + 1.4; }
    if (n.lookCam && sp.usShot && t > sp.usShot) { sp.usShot = 0; sp.ft = t; if (flashL) sp.fl.getWorldPosition(flashL.position); if (AU.on) sfx('shutter', .7); }
    if (n.lookCam && n.wait <= 0) n.lookCam = false;
    if (!n.lookCam && n.wait > 0 && t > sp.next) { sp.next = t + 4 + Math.random() * 4; sp.ft = t; if (flashL) sp.fl.getWorldPosition(flashL.position); if (AU.on && dCam < 10) sfx('shutter', .5); }
  });
}
