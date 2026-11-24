// Fontaine avec statue d'alien dorée au milieu du couloir (prototype l. 715–731).
import * as T from 'three';
import { H, Z0, coarse } from '../config';
import { w } from './world';
import { canv } from './textures';
import { part } from './parts';

import { alien, parts } from './aliens/alien';

export const FZ = Z0 - 25.5;

export function buildFountain() {
  const { scene, gold } = w;
  const stone = new T.MeshStandardMaterial({ color: 0x2b2621, roughness: .8 });
  const basin = new T.Mesh(new T.CylinderGeometry(.9, .97, .44, 8), stone); basin.position.set(0, .22, FZ); basin.rotation.y = Math.PI / 8; scene.add(basin);
  const rim = new T.Mesh(new T.CylinderGeometry(.95, .95, .05, 8, 1, true), gold); rim.position.set(0, .45, FZ); rim.rotation.y = Math.PI / 8; scene.add(rim);
  const wO = canv(256, 256);
  const water = new T.Mesh(new T.CircleGeometry(.86, 8), new T.MeshStandardMaterial({ map: wO.t, color: 0xffffff, metalness: .2, roughness: .05, emissive: 0x2a8aa0, emissiveMap: wO.t, emissiveIntensity: .9 }));
  water.rotation.x = -Math.PI / 2; water.rotation.z = Math.PI / 8; water.position.set(0, .455, FZ); scene.add(water);
  const ped = new T.Mesh(new T.CylinderGeometry(.13, .2, .85, 16), stone); ped.position.set(0, .8, FZ); scene.add(ped);
  const cup = new T.Mesh(new T.CylinderGeometry(.32, .12, .14, 16), gold); cup.position.set(0, 1.25, FZ); scene.add(cup);
  const statueM = new T.MeshStandardMaterial({ color: 0xd4af5a, metalness: 1, roughness: .25 }); const st = alien(0);
  st.traverse(o => { if ((o as T.Mesh).isMesh) (o as T.Mesh).material = statueM; if ((o as T.Sprite).isSprite) o.visible = false; });
  parts(st).shadow.visible = false; st.scale.setScalar(.72); st.position.set(0, 1.27, FZ); st.rotation.y = 0; parts(st).arms[1].rotation.z = 2.6; parts(st).arms[0].rotation.z = -.4; scene.add(st);
  part('fontaine', basin, rim, ped, cup, st);
  const fs2 = new T.SpotLight(0xffe2a8, 5, 7, .45, .6, 1.3); fs2.userData.baked = true; fs2.position.set(0, H - .1, FZ + 1.6); fs2.target = st; scene.add(fs2);
  const JN = coarse ? 70 : 140, ja = new Float32Array(JN * 3), jg = new T.BufferGeometry(); jg.setAttribute('position', new T.BufferAttribute(ja, 3));
  const jp = new T.Points(jg, new T.PointsMaterial({ color: 0xd8f4ff, size: .065, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false })); jp.frustumCulled = false; scene.add(jp);
  const ph = Array.from({ length: JN }, () => Math.random()), an = Array.from({ length: JN }, () => Math.random() * Math.PI * 2);

  function drawWater(t: number): void {
    const g = wO.g, wd = 256; g.fillStyle = '#1f6f86'; g.fillRect(0, 0, wd, wd);
    const r = g.createRadialGradient(wd / 2, wd / 2, 10, wd / 2, wd / 2, wd / 2); r.addColorStop(0, '#5cc6dc'); r.addColorStop(1, '#16566b'); g.fillStyle = r; g.fillRect(0, 0, wd, wd);
    g.strokeStyle = 'rgba(220,250,255,.55)'; for (let k = 0; k < 5; k++) { const u = (t * .35 + k / 5) % 1; g.globalAlpha = 1 - u; g.lineWidth = 3; g.beginPath(); g.arc(wd / 2, wd / 2, 20 + u * 108, 0, 7); g.stroke(); }
    g.globalAlpha = 1; wO.t.needsUpdate = true;
  }
  /** jets d'eau en particules (+ surface redessinée une image sur trois) */
  function updJets(t: number): void {
    if (w.fr % 3 === 0) drawWater(t);
    for (let i = 0; i < JN; i++) { const p = (ph[i] + t * .55) % 1, r = .12 + p * .68; ja[i * 3] = Math.cos(an[i]) * r; ja[i * 3 + 1] = 1.3 + 1.1 * p - 1.95 * p * p; ja[i * 3 + 2] = FZ + Math.sin(an[i]) * r; }
    jg.attributes.position.needsUpdate = true;
  }
  return { updJets };
}
