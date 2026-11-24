// Banc avec un alien endormi : yeux fermés, il se réveille et te regarde au clic (prototype l. 703–713, 789–794).
import * as T from 'three';
import { Z0, reduce } from '../config';
import { w } from './world';
import { tex } from './textures';
import { part } from './parts';

import { alien, parts } from './aliens/alien';

export function buildBench() {
  const { scene, gold } = w;
  const zzz: T.Sprite[] = [];
  const bz = Z0 - 31.4, bx = -2.25; const wd = new T.MeshStandardMaterial({ color: 0x3a2616, roughness: .7 });
  const seat = new T.Mesh(new T.BoxGeometry(.46, .07, 1.7), wd); seat.position.set(bx, .46, bz); scene.add(seat); part('banc', seat);
  [[-.75], [.75]].forEach(([dz]) => { [-.17, .17].forEach(dx => { const l = new T.Mesh(new T.BoxGeometry(.05, .44, .05), gold); l.position.set(bx + dx, .22, bz + dz); scene.add(l); part('banc', l); }); });
  const a = alien(0x4f6a74); parts(a).shadow.visible = false; a.rotation.set(-Math.PI / 2, 0, 0); a.position.set(bx, .72, bz + .88);
  // yeux ouverts (grands ovales + pupilles) masqués, paupières visibles
  const eyes: T.Object3D[] = [];
  parts(a).head.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.geometry.type === 'SphereGeometry' && ((o.scale.x > 1.3 && o.scale.y < 1) || (m.geometry as T.SphereGeometry).parameters.radius < .02)) eyes.push(o); });
  eyes.forEach(o => o.visible = false);
  const lidM = new T.MeshBasicMaterial({ color: 0x111111 }), lids: T.Mesh[] = [];
  [-1, 1].forEach(sd => { const l = new T.Mesh(new T.TorusGeometry(.065, .011, 6, 18, Math.PI), lidM); l.position.set(sd * .13, 0, .255); l.rotation.z = Math.PI + sd * .25; parts(a).head.add(l); lids.push(l); });
  const sleep = { eyes, lids, t0: -99 }; parts(a).sleep = sleep; scene.add(a);
  const zt = tex((g, wd2, h) => { g.fillStyle = '#e9e0cc'; g.font = 'italic 600 100px Georgia'; g.textAlign = 'center'; g.fillText('z', wd2 / 2, h * .75); }, 128, 128);
  for (let i = 0; i < 3; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: zt, transparent: true, depthWrite: false })); s.userData.ph = i / 3; scene.add(s); zzz.push(s); }
  const base = new T.Vector3(bx + .1, 1.05, bz - .5);
  const q0 = new T.Quaternion();

  function update(t: number): void {
    const e = t - sleep.t0, awake = e >= 0 && e < 6.2;
    const up = !awake ? 0 : e < .6 ? e / .6 : e < 5.4 ? 1 : Math.max(0, 1 - (e - 5.4) / .8); const eu = up * up * (3 - 2 * up);
    a.rotation.x = -Math.PI / 2 + eu * .85; const open2 = awake && e > .25 && e < 5.7; eyes.forEach(o => o.visible = open2); lids.forEach(o => o.visible = !open2);
    const h = parts(a).head;
    if (open2 && e > .5 && e < 5.4) { const q = h.quaternion.clone(); h.lookAt(w.cam.position); const q2 = h.quaternion.clone(); h.quaternion.copy(q).slerp(q2, .15); }
    else h.quaternion.slerp(q0, .1);
    zzz.forEach(s => { const u = (t * .35 + s.userData.ph) % 1; s.position.copy(base).add(new T.Vector3(u * .15, u * .8, u * .25)); s.scale.setScalar(.12 + u * .18); s.material.opacity = awake ? 0 : Math.sin(u * Math.PI); });
    if (!reduce) parts(a).b.scale.y = awake ? 1 : 1 + Math.sin(t * 1.3) * .03;
  }
  return { sleeper: a, sleep, update };
}
export type Bench = ReturnType<typeof buildBench>;
