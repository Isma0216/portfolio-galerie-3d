// Références 3D : trophées muraux cliquables — fourche, hache, étoile (prototype l. 603–628).
import * as T from 'three';
import { W, Z0 } from '../config';
import { NMAIN } from '../data/fiches';
import { w } from './world';
import { tex, fitText, SERIF } from './textures';
import { HIT_M } from './paintings';
import { part } from './parts';


const boardM = new T.MeshStandardMaterial({ color: 0x120d08, roughness: .85 });

function trophy(s: number, dz: number, build: () => T.Object3D, label: string, idx: number): T.Object3D {
  const { scene, gold, glowT } = w;
  const z = Z0 - dz, x = s * (W / 2 - .02); const g = new T.Group(); g.position.set(x, 1.92, z); g.rotation.y = -s * Math.PI / 2; scene.add(g);
  const board = new T.Mesh(new T.BoxGeometry(1.05, 1.55, .04), boardM); board.position.z = .02; g.add(board); part('trophees', board);
  [[0, .79, 1.11, .04], [0, -.79, 1.11, .04], [.54, 0, .04, 1.55], [-.54, 0, .04, 1.55]].forEach(([a, b, ww, hh]) => { const m = new T.Mesh(new T.BoxGeometry(ww, hh, .06), gold); m.position.set(a, b, .03); g.add(m); part('trophees', m); });
  const o = build(); o.position.z = .1; g.add(o); part('trophees', o);
  const lt = tex((c, wd, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e2c275'); gr.addColorStop(1, '#b8913f'); c.fillStyle = gr; c.fillRect(0, 0, wd, h); c.strokeStyle = '#7a5d24'; c.lineWidth = 4; c.strokeRect(8, 8, wd - 16, h - 16); c.fillStyle = '#16130f'; c.textAlign = 'center'; fitText(c, label, wd / 2, h / 2 + 24, wd - 80, 64, '700', SERIF); }, 1024, 180);
  const pl = new T.Mesh(new T.PlaneGeometry(.72, .13), new T.MeshStandardMaterial({ map: lt, metalness: .5, roughness: .4 })); pl.position.set(0, -.95, .035); g.add(pl);
  const hit = new T.Mesh(new T.PlaneGeometry(1.2, 1.9), HIT_M); hit.position.z = .15; hit.userData.i = idx; g.add(hit); w.hits.push(hit);
  const sp = new T.SpotLight(0xffd892, 2.5, 5, .6, .6, 1.4); sp.userData.baked = true; sp.position.set(x - s * .9, 3.6, z); sp.target.position.set(x, 1.8, z); scene.add(sp, sp.target);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xffd88a, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false })); glow.position.set(0, .1, .25); glow.scale.setScalar(1.9); g.add(glow);
  w.XF.push({ x, z, s, y: 1.92, obj: o, glow });
  return o;
}

export function buildTrophies(): void {
  w.XF = [];
  const wood = new T.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .85 }), rust = new T.MeshStandardMaterial({ color: 0x4a3d33, metalness: .7, roughness: .55 });
  // Fourche de Ganado (Resident Evil 4)
  trophy(-1, 19.2, () => {
    const g = new T.Group(); const h = new T.Mesh(new T.CylinderGeometry(.022, .026, 1.3, 10), wood); h.position.y = -.15; g.add(h);
    const cb = new T.Mesh(new T.BoxGeometry(.3, .035, .03), rust); cb.position.y = .5; g.add(cb); const ferrule = new T.Mesh(new T.CylinderGeometry(.03, .03, .1, 10), rust); ferrule.position.y = .46; g.add(ferrule);
    [-.13, 0, .13].forEach((x, k) => { const t = new T.Mesh(new T.CylinderGeometry(.009, .013, .42, 8), rust); t.position.set(x, .72, 0); t.rotation.z = (k - 1) * -.06; g.add(t); const tip = new T.Mesh(new T.ConeGeometry(.012, .05, 8), rust); tip.position.set(x + (k - 1) * .013, .955, 0); g.add(tip); });
    g.rotation.z = .55; return g;
  }, 'Fourche de Ganado', NMAIN);
  // Hache de Lee Everett (The Walking Dead S1)
  trophy(1, 31.7, () => {
    const g = new T.Group(); const h = new T.Mesh(new T.CylinderGeometry(.026, .03, 1.05, 10), new T.MeshStandardMaterial({ color: 0x151515, roughness: .5 })); g.add(h);
    const grip = new T.Mesh(new T.CylinderGeometry(.032, .032, .25, 10), new T.MeshStandardMaterial({ color: 0xc9961f, roughness: .6 })); grip.position.y = -.38; g.add(grip);
    const red = new T.MeshStandardMaterial({ color: 0xa3201b, metalness: .4, roughness: .4 }); const head = new T.Mesh(new T.BoxGeometry(.3, .13, .045), red); head.position.set(.04, .48, 0); g.add(head);
    const edge = new T.Mesh(new T.BoxGeometry(.05, .17, .03), new T.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 1, roughness: .2 })); edge.position.set(.21, .48, 0); g.add(edge);
    const pick = new T.Mesh(new T.ConeGeometry(.04, .2, 8), red); pick.rotation.z = Math.PI / 2; pick.position.set(-.19, .48, 0); g.add(pick);
    g.rotation.z = -.5; return g;
  }, 'Hache de Lee Everett', NMAIN + 1);
  // Étoile des Joestar (JoJo)
  trophy(1, 5.5, () => {
    const g = new T.Group(), sh = new T.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .42, a = Math.PI / 2 + i * Math.PI / 5; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    sh.closePath();
    const geo = new T.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 4 }); geo.center();
    const st = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xe0b84e, metalness: 1, roughness: .18, emissive: 0x3a2a08 })); st.position.y = .12; st.rotation.z = -.12; g.add(st); g.userData.spinStar = st;
    return g;
  }, 'Étoile des Joestar', NMAIN + 2);
}
