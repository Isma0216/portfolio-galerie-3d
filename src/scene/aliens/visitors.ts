// Ouvriers casqués devant l'affiche + aliens visiteurs qui se promènent et regardent les œuvres (prototype l. 582–600).
import * as T from 'three';
import { W } from '../../config';
import { ui } from '../../core/state';
import { w, type Npc } from '../world';
import { alien, hat, parts } from './alien';
import { tex } from '../textures';
import { EZ } from '../construction';
import { NF } from '../paintings';

export function buildWorkers(): void {
  const { scene } = w;
  w.workers = [];
  {
    const a = alien(0x4b6a5f); hat(a); a.position.set(-.9, 0, EZ + 1.4); a.rotation.y = .15; scene.add(a);
    const planT = tex((g, wd, h) => { g.fillStyle = '#1d4f8a'; g.fillRect(0, 0, wd, h); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.strokeRect(14, 14, wd - 28, h - 28); g.strokeRect(40, 40, 90, 60); g.strokeRect(150, 40, 70, 110); g.beginPath(); g.moveTo(40, 130); g.lineTo(130, 130); g.stroke(); g.globalAlpha = .25; for (let x = 0; x < wd; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, 256, 190);
    const plan = new T.Mesh(new T.PlaneGeometry(.62, .46), new T.MeshStandardMaterial({ map: planT, side: T.DoubleSide, roughness: .9 })); plan.position.set(0, .95, .36); plan.rotation.x = -.75; parts(a).b.add(plan);
    parts(a).arms.forEach((p, k) => { p.rotation.x = -1.1; p.rotation.z = (k ? 1 : -1) * .15; }); w.workers.push({ a, mode: 'plan' });
  }
  { const a = alien(0x5b4f6e); hat(a); a.position.set(1, 0, EZ + 1.1); a.rotation.y = Math.PI * .95; scene.add(a); parts(a).arms[1].rotation.z = 2.5; w.workers.push({ a, mode: 'point' }); }
  {
    const a = alien(0x6b5c44); hat(a); a.position.set(.1, 0, EZ + 2.1); a.rotation.y = -.6; scene.add(a);
    const plank = new T.Mesh(new T.BoxGeometry(1.3, .06, .16), new T.MeshStandardMaterial({ color: 0x6a4a2a, roughness: .8 })); plank.position.set(.22, 1.12, 0); plank.rotation.y = Math.PI / 2; parts(a).b.add(plank); parts(a).arms[1].rotation.z = 2.9; w.workers.push({ a, mode: 'plank' });
  }
}

export function buildVisitors(): void {
  w.npcs = [0x3f5f58, 0x4d4766, 0x5e5442, 0x3d4f63, 0x5a4050].map((c, i) => {
    const g = alien(c); g.scale.setScalar(.95 + Math.random() * .2); w.scene.add(g);
    const f = w.Fz[i]; g.position.set(f.x - f.s * 1.2, 0, f.z + .8);
    return { g, target: null, wait: Math.random() * 4, speed: .5 + Math.random() * .25, phase: Math.random() * 6, look: i };
  });
}

function pickTarget(n: Npc): void {
  const i = Math.floor(Math.random() * NF); const f = w.Fz[i]; n.look = i;
  n.target = new T.Vector3(f.x - f.s * (1.05 + Math.random() * .3), 0, f.z + (Math.random() - .5) * 1.4);
}

export function updNpc(n: Npc, dt: number, t: number): void {
  if (w.disco > 0) return;
  const g = n.g, u = parts(g), camPos = w.camPos;
  const cx = g.position.x - camPos.x, cz = g.position.z - camPos.z, cd = Math.hypot(cx, cz);
  g.visible = !(ui.entered && cd < 1.15);
  // s'écarte quand le visiteur arrive
  if (cd < 3 && ui.entered) { const sx = g.position.x >= camPos.x ? 1 : -1; g.position.x = Math.max(-W / 2 + .45, Math.min(W / 2 - .45, g.position.x + sx * (3 - cd) * dt * 4)); g.position.z += (cz > -1.2 ? 1 : -1) * (3 - cd) * dt * 3.5; if (cd < 2.4) return; }
  u.b.position.y = .08 + Math.sin(t * 2 + n.phase) * .04; u.shadow.scale.setScalar(1 - u.b.position.y * 1.5);
  u.tips.forEach((s, k) => s.material.opacity = .6 + .4 * Math.sin(t * 3 + n.phase + k));
  if (n.wait > 0) {
    n.wait -= dt; const f = w.Fz[n.look];
    const want = n.lookCam ? Math.atan2(camPos.x - g.position.x, camPos.z - g.position.z) : Math.atan2(f.x - g.position.x, f.z - g.position.z);
    g.rotation.y += Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y)) * .04;
    u.head.rotation.z = Math.sin(t * .7 + n.phase) * .18; u.head.rotation.x = -.08; if (n.wait <= 0) pickTarget(n); return;
  }
  if (!n.target) pickTarget(n);
  const d = n.target!.clone().sub(g.position); d.y = 0; const dist = d.length();
  if (dist < .08) { n.target = null; n.wait = 4 + Math.random() * 6; return; }
  const want = Math.atan2(d.x, d.z); g.rotation.y += Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y)) * .08;
  g.position.addScaledVector(d.normalize(), Math.min(dist, n.speed * dt)); u.head.rotation.z *= .95; u.head.rotation.x *= .95; u.b.rotation.z = Math.sin(t * 5 + n.phase) * .04;
}

/** ouvriers : petites animations sur place (boucle, prototype l. 905–908) */
export function updWorkers(t: number): void {
  w.workers.forEach((wk, k) => {
    const u = parts(wk.a); u.b.position.y = .06 + Math.sin(t * 2 + k) * .03;
    if (wk.mode === 'plan') { u.head.rotation.x = .35 + Math.sin(t * .8) * .08; u.head.rotation.y = Math.sin(t * .5) * .25; }
    if (wk.mode === 'point') { u.arms[1].rotation.z = 2.4 + Math.sin(t * 1.6) * .25; u.head.rotation.y = Math.sin(t * .4) * .3; }
    if (wk.mode === 'plank') { u.b.rotation.z = Math.sin(t * 1.2) * .05; u.head.rotation.y = -.4 + Math.sin(t * .6) * .3; }
  });
}
