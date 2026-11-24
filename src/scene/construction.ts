// Chantier devant le mur du fond : barrière, cônes, lampe de chantier (prototype l. 510–520).
import * as T from 'three';
import { L, Z0 } from '../config';
import { w } from './world';
import { tex } from './textures';
import { part } from './parts';


export const EZ = Z0 - L;

export function buildConstruction(): void {
  const { scene, gold } = w;
  const stripeT = tex((g, wd, h) => { for (let x = -h; x < wd + h; x += 40) { g.fillStyle = '#d4af5a'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, h); g.lineTo(x + 20 + h, 0); g.lineTo(x + h, 0); g.fill(); } g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#0b0a08'; g.fillRect(0, 0, wd, h); }, 256, 32);
  const bar = new T.Mesh(new T.BoxGeometry(2.4, .16, .05), new T.MeshStandardMaterial({ map: stripeT, roughness: .6 })); bar.position.set(-1.3, .75, EZ + 2.6); scene.add(bar); part('chantier', bar);
  [-2.4, -.2].forEach(x => { const leg = new T.Mesh(new T.BoxGeometry(.06, .8, .06), gold); leg.position.set(x, .4, EZ + 2.6); scene.add(leg); part('chantier', leg); const ft = new T.Mesh(new T.BoxGeometry(.4, .04, .3), gold); ft.position.set(x, .02, EZ + 2.6); scene.add(ft); part('chantier', ft); });
  const coneT = tex((g, wd, h) => { g.fillStyle = '#0b0a08'; g.fillRect(0, 0, wd, h); g.fillStyle = '#d4af5a'; [.25, .6].forEach(v => g.fillRect(0, h * v, wd, h * .15)); }, 64, 128);
  const coneM = new T.MeshStandardMaterial({ map: coneT, roughness: .5 }), baseM = new T.MeshStandardMaterial({ color: 0x0b0a08 });
  [[1.6, EZ + 2.2], [2.3, EZ + 2.9]].forEach(([x, z]) => { const c = new T.Mesh(new T.ConeGeometry(.17, .55, 20), coneM); c.position.set(x, .29, z); scene.add(c); part('chantier', c); const b = new T.Mesh(new T.BoxGeometry(.4, .04, .4), baseM); b.position.set(x, .02, z); scene.add(b); part('chantier', b); });
  {
    const g = new T.Group(); g.position.set(2.5, 0, EZ + 3.4); scene.add(g); part('chantier', g);
    [0, 1, 2].forEach(k => { const l = new T.Mesh(new T.CylinderGeometry(.015, .015, 1.7, 6), gold); const a = k / 3 * Math.PI * 2; l.position.set(Math.cos(a) * .22, .8, Math.sin(a) * .22); l.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); g.add(l); });
    const head = new T.Mesh(new T.BoxGeometry(.36, .26, .14), new T.MeshStandardMaterial({ color: 0x111, metalness: .6, roughness: .4 })); head.position.y = 1.7; head.rotation.y = Math.PI * .85; g.add(head);
    const lens = new T.Mesh(new T.PlaneGeometry(.3, .2), new T.MeshBasicMaterial({ color: 0xfff4d6 })); lens.position.set(-.04, 1.7, -.075); lens.rotation.y = Math.PI * .85 + Math.PI; g.add(lens);
    const wl = new T.SpotLight(0xfff0d0, 4, 12, .55, .5, 1.1); wl.userData.baked = true; wl.position.set(2.4, 1.75, EZ + 3.2); wl.target.position.set(-.3, 2.6, EZ); scene.add(wl, wl.target);
  }
}
