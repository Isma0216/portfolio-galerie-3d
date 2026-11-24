// Ciel de nuit : dôme, étoiles, lune, planète à anneaux, fusée, OVNI, petit OVNI, satellite, étoiles filantes (prototype l. 413–455, 911–929).
import * as T from 'three';
import { L, H, Z0, coarse } from '../config';
import { w } from './world';
import { tex, canv } from './textures';

/** matériau « non éclairé », hors brouillard */
export const B = (c: T.ColorRepresentation, o: T.MeshBasicMaterialParameters = {}) => new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o));

export function rocketM(): T.Group {
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(.32, .38, 2, 20), B(0xe9e0cc)); g.add(body);
  const nose = new T.Mesh(new T.ConeGeometry(.32, .8, 20), B(0xd4af5a)); nose.position.y = 1.4; g.add(nose);
  const win = new T.Mesh(new T.CircleGeometry(.14, 20), B(0x5fd0c4)); win.position.set(0, .35, .34); g.add(win);
  for (let k = 0; k < 3; k++) { const f = new T.Mesh(new T.BoxGeometry(.04, .6, .5), B(0xb3473a)); f.position.y = -.75; f.rotation.y = k * Math.PI * 2 / 3; f.translateZ(.38); g.add(f); }
  const flame = new T.Sprite(new T.SpriteMaterial({ map: w.glowT, color: 0xff9a3c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  flame.position.y = -1.4; flame.scale.set(.9, 1.6, 1); g.add(flame); g.userData.flame = flame;
  return g;
}

function ufoM(): T.Group {
  const g = new T.Group(); const sau = new T.Mesh(new T.SphereGeometry(2, 36, 16), B(0x6f6b64)); sau.scale.set(1, .22, 1); g.add(sau);
  const rim = new T.Mesh(new T.TorusGeometry(2, .08, 8, 60), B(0xd4af5a)); rim.rotation.x = Math.PI / 2; g.add(rim);
  const dome = new T.Mesh(new T.SphereGeometry(.85, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), B(0x8fe3d2, { transparent: true, opacity: .75 })); dome.position.y = .3; g.add(dome);
  const lights: T.Mesh[] = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const l = new T.Mesh(new T.SphereGeometry(.1, 8, 6), B(k % 2 ? 0xffd88a : 0x7ff0dc)); l.position.set(Math.cos(a) * 1.75, -.12, Math.sin(a) * 1.75); g.add(l); lights.push(l); }
  const beam = new T.Mesh(new T.ConeGeometry(2.2, 9, 32, 1, true), B(0x9ff5e0, { transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = -4.6; g.add(beam);
  g.userData = { lights, beam };
  return g;
}

export function buildSky() {
  const { scene, glowT } = w;
  const skyT = tex((g, wd, h) => {
    const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#0d1428'); r.addColorStop(.55, '#0a0d18'); r.addColorStop(1, '#0b0a08'); g.fillStyle = r; g.fillRect(0, 0, wd, h);
    g.globalAlpha = .08; for (let i = 0; i < 60; i++) { const x = wd * .2 + Math.random() * wd * .6, y = h * .15 + Math.random() * h * .25; const rg = g.createRadialGradient(x, y, 0, x, y, 40); rg.addColorStop(0, '#c8b8ff'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - 40, y - 40, 80, 80); }
  }, 512, 512);
  const SKYC = new T.Vector3(0, H - 6, Z0 - L / 2);
  const sky = new T.Mesh(new T.SphereGeometry(90, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ map: skyT, side: T.BackSide, fog: false })); sky.position.copy(SKYC); scene.add(sky);
  const starSets: T.Points<T.BufferGeometry, T.PointsMaterial>[] = [];
  ([[coarse ? 500 : 900, .16, .9], [coarse ? 180 : 350, .26, 1]] as const).forEach(([n, sz, op]) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * 1.3; a[i * 3] = SKYC.x + Math.sin(ph) * Math.cos(th) * 80; a[i * 3 + 1] = SKYC.y + Math.cos(ph) * 80; a[i * 3 + 2] = SKYC.z + Math.sin(ph) * Math.sin(th) * 80; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const m = new T.Points(g, new T.PointsMaterial({ color: 0xfff4dc, size: sz, transparent: true, opacity: op, fog: false, depthWrite: false })); scene.add(m); starSets.push(m);
  });
  // lune
  const moon = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xfff0d0, fog: false, transparent: true, depthWrite: false })); moon.position.set(-16, 20, Z0 - L - 25); moon.scale.setScalar(12); scene.add(moon);
  const moonO = canv(256, 256);
  ((g: CanvasRenderingContext2D, wd: number, h: number) => { g.fillStyle = '#f4ead2'; g.beginPath(); g.arc(wd / 2, h / 2, wd / 2, 0, 7); g.fill(); g.fillStyle = 'rgba(150,135,110,.35)'; [[80, 90, 22], [160, 140, 30], [110, 180, 14], [170, 70, 12]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); })(moonO.g, 256, 256);
  moonO.t.needsUpdate = true;
  const moonCore = new T.Mesh(new T.CircleGeometry(2.2, 48), B(0xffffff, { map: moonO.t, transparent: true })); moonCore.position.copy(moon.position); moonCore.lookAt(0, 1.7, Z0); scene.add(moonCore);
  // planète à anneaux
  const pT = tex((g, wd, h) => {
    const c = ['#5a3d22', '#8a6234', '#c9a25a', '#7a5530', '#b08a4a', '#5f4326', '#d8b46a']; for (let y = 0; y < h; y += 10) { g.fillStyle = c[(y / 10) % c.length]; g.fillRect(0, y, wd, 10); }
    const r = g.createRadialGradient(wd * .35, h * .35, 10, wd / 2, h / 2, wd * .7); r.addColorStop(0, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = r; g.fillRect(0, 0, wd, h);
  }, 256, 256);
  const planet = new T.Group(); planet.position.set(20, 15, Z0 - L - 35); scene.add(planet);
  planet.add(new T.Mesh(new T.SphereGeometry(4, 40, 24), B(0xffffff, { map: pT })));
  const pring = new T.Mesh(new T.RingGeometry(5.4, 8, 80), B(0xd4af5a, { transparent: true, opacity: .45, side: T.DoubleSide })); pring.rotation.x = 1.25; pring.rotation.y = .3; planet.add(pring);
  // fusée
  const rocket = rocketM(); rocket.visible = false; scene.add(rocket);
  const TR = 40, trA = new Float32Array(TR * 3), trG = new T.BufferGeometry(); trG.setAttribute('position', new T.BufferAttribute(trA, 3));
  const trail = new T.Points(trG, new T.PointsMaterial({ color: 0xd8c8a8, size: .5, transparent: true, opacity: .35, fog: false, depthWrite: false, map: glowT })); trail.visible = false; trail.frustumCulled = false; scene.add(trail);
  const rk = { t0: -99, dur: 9, a: new T.Vector3(), b: new T.Vector3() };
  // OVNI
  const ufo = ufoM(); ufo.position.set(6, 14, Z0 - L - 18); scene.add(ufo);
  const ufo2 = ufoM(); ufo2.scale.setScalar(.6); ufo2.visible = false; scene.add(ufo2);
  const u2 = { t0: -99, a: new T.Vector3(), b: new T.Vector3() };
  // satellite
  const sat = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xff6a5a, transparent: true, fog: false, depthWrite: false })); sat.scale.setScalar(.8); scene.add(sat);
  const shoot = new T.Mesh(new T.PlaneGeometry(3, .04), B(0xfff4dc, { transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); scene.add(shoot);
  let shootT = -10;

  function launchRocket(t: number): void {
    const dir = Math.random() < .5 ? 1 : -1; rk.t0 = t; rk.dur = 7 + Math.random() * 4;
    rk.a.set(-45 * dir, 8 + Math.random() * 4, Z0 - L - 12 - Math.random() * 20); rk.b.set(45 * dir, 16 + Math.random() * 8, rk.a.z - 10);
    for (let i = 0; i < TR; i++) { trA[i * 3] = rk.a.x; trA[i * 3 + 1] = rk.a.y; trA[i * 3 + 2] = rk.a.z; }
    rocket.visible = trail.visible = true;
  }

  /** animation du ciel (appelée par la boucle, dans le même ordre que le prototype) */
  function update(t: number): void {
    const { fr, cam } = w;
    starSets[1].material.opacity = .65 + .35 * Math.sin(t * 1.7); starSets[0].material.opacity = .75 + .15 * Math.sin(t * 2.3 + 1);
    // fusée
    if (t - rk.t0 > rk.dur + 8 + Math.random() * 12 && Math.random() < .01) launchRocket(t);
    const ru = (t - rk.t0) / rk.dur;
    if (ru >= 0 && ru <= 1) {
      const p = rk.a.clone().lerp(rk.b, ru); p.y += Math.sin(ru * Math.PI) * 4; const nx = rk.a.clone().lerp(rk.b, Math.min(1, ru + .01)); nx.y += Math.sin(Math.min(1, ru + .01) * Math.PI) * 4;
      rocket.position.copy(p); const v = nx.sub(p); rocket.rotation.z = Math.atan2(v.y, v.x) - Math.PI / 2; rocket.userData.flame.scale.set(.8 + Math.random() * .3, 1.4 + Math.random() * .6, 1);
      if (fr % 2 === 0) { trA.copyWithin(3, 0, (TR - 1) * 3); trA[0] = p.x - v.x * 8; trA[1] = p.y - v.y * 8; trA[2] = p.z; trG.attributes.position.needsUpdate = true; }
    } else if (rocket.visible && ru > 1.4) { rocket.visible = trail.visible = false; }
    // OVNI principal : flotte, clignote, rayon de temps en temps
    ufo.position.set(6 + Math.sin(t * .18) * 10, 14 + Math.sin(t * .7) * .6, Z0 - L - 18 + Math.cos(t * .13) * 4); ufo.rotation.y = t * .6; ufo.rotation.z = Math.sin(t * .5) * .08;
    (ufo.userData.lights as T.Mesh[]).forEach((l, i) => l.visible = Math.sin(t * 6 + i * 1.3) > -.2);
    const bm = Math.max(0, Math.sin(t * .35)) ** 6; ufo.userData.beam.material.opacity = bm * .16;
    // petit OVNI qui file
    if (!ufo2.visible && Math.random() < .002) { u2.t0 = t; const dir = Math.random() < .5 ? 1 : -1; u2.a.set(-40 * dir, 10 + Math.random() * 6, Z0 - L - 8); u2.b.set(40 * dir, 12 + Math.random() * 6, Z0 - L - 14); ufo2.visible = true; }
    if (ufo2.visible) { const u = (t - u2.t0) / 4; const e = u < .4 ? u / .4 * .45 : u < .6 ? .45 + (u - .4) * .25 : .5 + (u - .6) / .4 * .5; ufo2.position.copy(u2.a).lerp(u2.b, e); ufo2.position.y += Math.sin(t * 8) * .1; ufo2.rotation.y = t * 2; if (u >= 1) ufo2.visible = false; }
    // satellite
    sat.position.set(-30 + ((t * 1.2) % 60), 24, Z0 - L - 30); sat.material.opacity = (Math.sin(t * 4) > .6) ? 1 : .15;
    // étoile filante
    if (t - shootT > 9 + Math.random() * 30) { shootT = t; shoot.userData.a = new T.Vector3(-20 + Math.random() * 30, 18 + Math.random() * 8, Z0 - L - 10 - Math.random() * 20); shoot.lookAt(cam.position); }
    const su = (t - shootT) / 1.1;
    if (su >= 0 && su <= 1 && shoot.userData.a) { shoot.position.copy(shoot.userData.a).add(new T.Vector3(su * 14, -su * 5, 0)); shoot.rotation.z = -.35; shoot.material.opacity = Math.sin(su * Math.PI) * .9; } else shoot.material.opacity = 0;
  }

  return { moonCore, moonO, ufo, rocket, rk, update };
}
export type Sky = ReturnType<typeof buildSky>;
