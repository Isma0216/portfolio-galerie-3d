/* ===== Easter eggs : missile sur la lune (5 clics) et discothèque (code Konami / 3 taps sur l'OVNI) ===== (prototype l. 741–776, 804–823)
   Discothèque 12 s : néons vert et rose, confettis, aliens qui dansent, sons désordonnés ; les aliens reprennent leur pose ensuite. */
import * as T from 'three';
import { H, W, Z0, coarse } from '../../config';
import { ui } from '../../core/state';
import { found } from '../../ui/secrets';
import { closeP } from '../../ui/panel';
import { stopTour } from '../../ui/tour';
import { AU, sfx } from '../../audio/engine';
import { w, elapsed, type Npc } from '../world';
import { tex } from '../textures';
import { rocketM, type Sky } from '../sky';
import { parts } from '../aliens/alien';
import { talkers, say } from '../aliens/talk';
import { aimRay, ray } from '../../nav/pick';
import type { Bench } from '../bench';
import { markDynamic } from '../optimize';

let sky: Sky, bench: Bench;
let shake = 0, moonClicks: number[] = [], ufoTaps: number[] = [], discoStarted = 0, nextPop = 0;
let missile: T.Group, boomS: T.Sprite, debris: T.Points<T.BufferGeometry, T.PointsMaterial>, dgeo: T.BufferGeometry;
const ms = { t0: -9, a: new T.Vector3(), b: new T.Vector3(), hit: false };
const DN = 60, da = new Float32Array(DN * 3), dv: T.Vector3[] = [];
let discoG: T.Group, neonP: T.MeshBasicMaterial, neonG: T.MeshBasicMaterial, beams: T.Mesh[] = [], ball2: T.Mesh, dLights: T.PointLight[] = [];
let CN = 0, ca: Float32Array, cvel: number[] = [], cgeo: T.BufferGeometry, confetti: T.Points<T.BufferGeometry, T.PointsMaterial>;

export function buildEggs(s: Sky, b: Bench): void {
  sky = s; bench = b;
  const { scene, glowT } = w;
  missile = rocketM(); missile.scale.setScalar(.35); missile.visible = false; scene.add(missile);
  boomS = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xffb060, transparent: true, opacity: 0, fog: false, blending: T.AdditiveBlending, depthWrite: false })); scene.add(boomS);
  dgeo = new T.BufferGeometry(); dgeo.setAttribute('position', new T.BufferAttribute(da, 3));
  debris = new T.Points(dgeo, new T.PointsMaterial({ color: 0xffd08a, size: .5, transparent: true, opacity: 0, fog: false, depthWrite: false, blending: T.AdditiveBlending })); debris.frustumCulled = false; scene.add(debris);
  // discothèque
  discoG = new T.Group(); discoG.visible = false; markDynamic(discoG); scene.add(discoG);
  neonP = new T.MeshBasicMaterial({ color: 0xff2ea6 }); neonG = new T.MeshBasicMaterial({ color: 0x39ff88 });
  [-1, 1].forEach(s2 => { for (let k = 0; k < 8; k++) { const m = new T.Mesh(new T.BoxGeometry(.05, .05, 5.6), (k + (s2 > 0 ? 1 : 0)) % 2 ? neonP : neonG); m.position.set(s2 * (W / 2 - .06), 3.95, Z0 - 3 - k * 6); discoG.add(m); const m2 = m.clone(); m2.position.y = .32; m2.material = (k + (s2 > 0 ? 0 : 1)) % 2 ? neonP : neonG; discoG.add(m2); } });
  [0xff2ea6, 0x39ff88, 0xff2ea6, 0x39ff88].forEach(c => { const bm = new T.Mesh(new T.ConeGeometry(.9, 5, 24, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); bm.geometry.translate(0, -2.5, 0); discoG.add(bm); beams.push(bm); });
  const ballT = tex((g, wd, h) => { for (let y = 0; y < h; y += 16) for (let x = 0; x < wd; x += 16) { const v = 150 + Math.random() * 105; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 15, 15); } }, 256, 128);
  ball2 = new T.Mesh(new T.SphereGeometry(.32, 24, 16), new T.MeshStandardMaterial({ map: ballT, metalness: 1, roughness: .15, emissive: 0x333333 })); discoG.add(ball2);
  dLights = coarse ? [] : [new T.PointLight(0xff2ea6, 0, 11, 1.6), new T.PointLight(0x39ff88, 0, 11, 1.6)]; dLights.forEach(l => scene.add(l));
  CN = coarse ? 180 : 360; ca = new Float32Array(CN * 3); const cc = new Float32Array(CN * 3); cgeo = new T.BufferGeometry();
  const pal = [[1, .18, .65], [.22, 1, .53], [.83, .69, .35], [1, 1, 1]]; for (let i = 0; i < CN; i++) { const p = pal[i % 4]; cc.set(p, i * 3); cvel.push(.6 + Math.random() * .9); }
  cgeo.setAttribute('position', new T.BufferAttribute(ca, 3)); cgeo.setAttribute('color', new T.BufferAttribute(cc, 3));
  confetti = new T.Points(cgeo, new T.PointsMaterial({ size: .06, vertexColors: true, transparent: true, opacity: 0, depthWrite: false })); confetti.frustumCulled = false; scene.add(confetti);
  // code Konami
  const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kpos = 0;
  addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === KON[kpos]) { kpos++; if (kpos === KON.length) { kpos = 0; if (ui.entered) startDisco(); } } else kpos = k === KON[0] ? 1 : 0; });
}

function launchMissile(): void {
  found('lune'); ms.t0 = elapsed(); ms.hit = false; ms.a.set(w.camPos.x + .5, H + .5, w.camPos.z - 5); ms.b.copy(sky.moonCore.position); missile.visible = true; sfx('whoosh', .9);
}
function moonHit(): void {
  ms.hit = true; missile.visible = false; boomS.position.copy(sky.moonCore.position); boomS.userData.t0 = elapsed(); shake = 1; sfx('boom', 1.1);
  const g = sky.moonO.g; g.fillStyle = 'rgba(60,45,35,.8)'; g.beginPath(); g.arc(120 + Math.random() * 30, 110 + Math.random() * 30, 26, 0, 7); g.fill(); g.fillStyle = 'rgba(30,22,18,.9)'; g.beginPath(); g.arc(128, 120, 12, 0, 7); g.fill(); sky.moonO.t.needsUpdate = true;
  const mp = sky.moonCore.position;
  for (let i = 0; i < DN; i++) { da[i * 3] = mp.x; da[i * 3 + 1] = mp.y; da[i * 3 + 2] = mp.z; dv[i] = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(6 + Math.random() * 8); }
  debris.material.opacity = 1; debris.userData.t0 = elapsed();
}

export function startDisco(): void {
  if (w.disco > 0) return;
  found('disco'); if (ui.open) closeP(); stopTour();
  w.workers.forEach(wk => { wk.save = { ry: wk.a.rotation.y, az: parts(wk.a).arms.map(q => q.rotation.z) }; });
  w.npcs.forEach(n => { n.save = { arms: parts(n.g).arms.map(q => [q.rotation.x, q.rotation.z]) }; });
  w.disco = 12; discoStarted = elapsed(); discoG.visible = true; nextPop = 0;
  for (let i = 0; i < CN; i++) { ca[i * 3] = w.camPos.x + (Math.random() - .5) * 6; ca[i * 3 + 1] = 1 + Math.random() * 3.4; ca[i * 3 + 2] = w.camPos.z - 1 - Math.random() * 8; }
  confetti.material.opacity = 1; sfx('boom', .9); setTimeout(() => sfx('laser', .8), 180); setTimeout(() => sfx('rocket', .7), 420);
}

function danceNpc(n: Npc, dt: number, t: number, k: number): void {
  const g = n.g, u = parts(g); g.visible = true;
  const want = new T.Vector3(-1.7 + (k % 4) * 1.13, 0, w.camPos.z - 3.3 - Math.floor(k / 4) * 1.4); const d = want.sub(g.position); d.y = 0; const dist = d.length();
  if (dist > .1) g.position.addScaledVector(d.normalize(), Math.min(dist, 2.4 * dt));
  const beat = t * Math.PI * 2 * 1.9 + k; u.b.position.y = .1 + Math.abs(Math.sin(beat)) * .22; g.rotation.y += dt * (k % 2 ? 2.4 : -2.4); u.head.rotation.z = Math.sin(beat) * .3;
  if (u.arms) u.arms.forEach((p, j) => { p.rotation.z = (j ? 1 : -1) * (1.6 + Math.sin(beat + j * Math.PI) * .9); });
}

/** clics « easter eggs » ; renvoie true si le clic a servi */
export function egg(x: number, y: number): boolean {
  aimRay(x, y); const now = elapsed();
  if (ray.intersectObject(bench.sleeper, true).length) { const S = bench.sleep; if (now - S.t0 > 6.5) { S.t0 = now; found('dormeur'); if (AU.ctx || AU.on) sfx('chat', .6); } return true; }
  if (ray.intersectObject(sky.moonCore).length) { moonClicks = moonClicks.filter(c => now - c < 3); moonClicks.push(now); sfx('pop', .4); if (moonClicks.length >= 5 && !missile.visible && now - ms.t0 > 4) { moonClicks = []; launchMissile(); } return true; }
  { const roots: T.Object3D[] = talkers.map(o => o.g); const h = ray.intersectObjects(roots, true)[0]; if (h && h.distance < 12) { let o: T.Object3D | null = h.object; while (o && !roots.includes(o)) o = o.parent; const tk = talkers.find(x2 => x2.g === o); if (tk) { say(tk); return true; } } }
  if (ray.intersectObject(sky.ufo, true).length) { ufoTaps = ufoTaps.filter(c => now - c < 3); ufoTaps.push(now); if (ufoTaps.length >= 3) { ufoTaps = []; startDisco(); } return true; }
  return false;
}

/** missile, explosion, débris, tremblement de la caméra */
export function updMissile(t: number, dt: number): void {
  if (missile.visible) {
    const u = Math.min(1, (t - ms.t0) / 2); const p = ms.a.clone().lerp(ms.b, u); p.y += Math.sin(u * Math.PI) * 4; const nx = ms.a.clone().lerp(ms.b, Math.min(1, u + .01)); nx.y += Math.sin(Math.min(1, u + .01) * Math.PI) * 4;
    missile.position.copy(p); const v = nx.sub(p).normalize(); missile.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v); missile.userData.flame.scale.set(.8 + Math.random() * .3, 1.5 + Math.random() * .6, 1); if (u >= 1 && !ms.hit) moonHit();
  }
  if (boomS.userData.t0 !== undefined) { const u = (t - boomS.userData.t0) / 1.3; if (u <= 1) { boomS.scale.setScalar(4 + u * 26); boomS.material.opacity = 1 - u; } else boomS.material.opacity = 0; }
  if (debris.material.opacity > 0) { const u = t - debris.userData.t0; for (let i = 0; i < DN; i++) { da[i * 3] += dv[i].x * dt; da[i * 3 + 1] += dv[i].y * dt; da[i * 3 + 2] += dv[i].z * dt; } dgeo.attributes.position.needsUpdate = true; debris.material.opacity = Math.max(0, 1 - u / 2); }
  if (shake > 0) { const a = shake * .22, cam = w.cam; cam.position.x += (Math.random() - .5) * a; cam.position.y += (Math.random() - .5) * a; cam.rotation.z += (Math.random() - .5) * a * .15; shake = Math.max(0, shake - dt * 1.2); }
}

export function updDisco(t: number, dt: number): void {
  if (w.disco <= 0) return;
  const el = t - discoStarted; w.disco = 12 - el; const on = w.disco > 0, camPos = w.camPos;
  const fl = (Math.sin(el * 12) > 0); neonP.color.setHex(fl ? 0xff2ea6 : 0x7a1050); neonG.color.setHex(fl ? 0x2a8a4a : 0x39ff88);
  beams.forEach((b, i) => { b.position.set((i - 1.5) * 1.3, H - .05, camPos.z - 4.5); b.rotation.z = Math.sin(el * 2 + i) * .6; b.rotation.x = Math.cos(el * 1.6 + i * 1.3) * .5; });
  ball2.position.set(camPos.x, H - .4, camPos.z - 3.2); ball2.rotation.y = el * 1.5;
  dLights.forEach((l, i) => { l.intensity = on ? 3.2 : 0; l.position.set(Math.sin(el * 2.2 + i * Math.PI) * 2, 2.6, camPos.z - 3 + Math.cos(el * 1.7 + i) * 2); });
  w.rug.material.emissive.setHex(Math.sin(el * 6) > 0 ? 0x5a0a3a : 0x0a4a22);
  w.sconces.forEach(s => { s.glow.material.opacity *= .25; s.wash.material.opacity *= .2; }); w.spots.forEach(s => s.intensity *= .35);
  w.npcs.forEach((n, k) => danceNpc(n, dt, t, k));
  w.workers.forEach((wk, k) => { const u = parts(wk.a), beat = t * Math.PI * 2 * 1.9 + k * 2; u.b.position.y = .08 + Math.abs(Math.sin(beat)) * .2; wk.a.rotation.y += dt * 2; u.arms.forEach((p, j) => p.rotation.z = (j ? 1 : -1) * (1.6 + Math.sin(beat + j * Math.PI) * .9)); });
  for (let i = 0; i < CN; i++) { ca[i * 3 + 1] -= cvel[i] * dt; ca[i * 3] += Math.sin(t * 3 + i) * .004; if (ca[i * 3 + 1] < .02) { if (on) { ca[i * 3 + 1] = 4.2; ca[i * 3] = camPos.x + (Math.random() - .5) * 6; ca[i * 3 + 2] = camPos.z - 1 - Math.random() * 8; } else ca[i * 3 + 1] = .02; } }
  cgeo.attributes.position.needsUpdate = true;
  if (on && el > nextPop) {
    const r = Math.random(); nextPop = el + (r < .3 ? .08 + Math.random() * .2 : r < .75 ? .3 + Math.random() * .7 : .9 + Math.random() * 1.1); const k = Math.random(), pa = (Math.random() - .5) * 1.6;
    if (k < .37) { sfx('laser', .8, pa); if (Math.random() < .4) setTimeout(() => sfx('laser', .6, -pa), 40 + Math.random() * 120); } else if (k < .45) sfx('boom', .45 + Math.random() * .4, pa); else if (k < .59) sfx('zap', .7, pa); else if (k < .71) sfx('warp', .7, pa); else if (k < .83) sfx('clank', .6, pa); else sfx('rocket', .55, pa);
  }
  if (!on) {
    discoG.visible = false; confetti.material.opacity = 0; w.rug.material.emissive.setHex(0); dLights.forEach(l => l.intensity = 0);
    w.npcs.forEach(n => { const u = parts(n.g); n.target = null; n.wait = 0; if (n.save) u.arms.forEach((q, j) => { q.rotation.x = n.save!.arms[j][0]; q.rotation.z = n.save!.arms[j][1]; }); u.head.rotation.set(0, 0, 0); u.b.rotation.set(0, 0, 0); u.b.position.y = .08; });
    w.workers.forEach(wk => { if (!wk.save) return; wk.a.rotation.y = wk.save.ry; parts(wk.a).arms.forEach((q, j) => q.rotation.z = wk.save!.az[j]); parts(wk.a).b.position.y = .06; });
    sfx('whoosh', .5);
  }
}
