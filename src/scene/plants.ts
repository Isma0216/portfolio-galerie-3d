// Plantes en pots le long des murs + poussière dorée (prototype l. 539–562).
import * as T from 'three';
import { L, W, H, Z0, coarse } from '../config';
import { w } from './world';
import { tex } from './textures';
import { markDynamic } from './optimize';
import { part } from './parts';


export function buildPlants(): { top: T.Group; ph: number }[] {
  const { scene, gold } = w;
  const plants: { top: T.Group; ph: number }[] = [];
  const potM = new T.MeshStandardMaterial({ color: 0x111, metalness: .5, roughness: .3 }), soilM = new T.MeshStandardMaterial({ color: 0x2a1d12, roughness: 1 });
  const leafT = tex((g, wd, h) => { const r = g.createLinearGradient(0, 0, wd, 0); r.addColorStop(0, '#1f4a2a'); r.addColorStop(.5, '#3d7a45'); r.addColorStop(1, '#1f4a2a'); g.fillStyle = r; g.fillRect(0, 0, wd, h); g.strokeStyle = 'rgba(200,230,170,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(wd / 2, 0); g.lineTo(wd / 2, h); g.stroke(); }, 64, 256);
  const leafM = new T.MeshStandardMaterial({ map: leafT, roughness: .75, side: T.DoubleSide });
  const snakeT = tex((g, wd, h) => { g.fillStyle = '#2c5a32'; g.fillRect(0, 0, wd, h); for (let y = 0; y < h; y += 14) { g.fillStyle = 'rgba(150,190,110,.35)'; g.fillRect(0, y, wd, 5); } g.fillStyle = '#c9b85a'; g.fillRect(0, 0, 4, h); g.fillRect(wd - 4, 0, 4, h); }, 48, 256);
  const snakeM = new T.MeshStandardMaterial({ map: snakeT, roughness: .6, side: T.DoubleSide });
  const leafS = new T.Shape(); leafS.moveTo(0, 0); leafS.quadraticCurveTo(.09, .25, 0, .55); leafS.quadraticCurveTo(-.09, .25, 0, 0);
  const leafG = new T.ShapeGeometry(leafS, 8);
  { const uv = leafG.attributes.uv, p = leafG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + .09) / .18, p.getY(i) / .55); }
  const spots2: [number, number, 'palm' | 'snake'][] = [[-1, 6.5, 'palm'], [1, 7.5, 'snake'], [-1, 13, 'snake'], [1, 19.6, 'palm'], [-1, 26, 'palm'], [1, 25.4, 'snake'], [-1, 38.4, 'snake'], [1, 35.5, 'palm']];
  spots2.forEach(([s, d, kind], k) => {
    const g = new T.Group(); g.position.set(s * (W / 2 - .38), 0, Z0 - d); scene.add(g);
    const pot = new T.Mesh(new T.CylinderGeometry(.22, .16, .42, 24), potM); pot.position.y = .21; g.add(pot);
    const rim = new T.Mesh(new T.TorusGeometry(.22, .018, 8, 32), gold); rim.rotation.x = Math.PI / 2; rim.position.y = .42; g.add(rim);
    const soil = new T.Mesh(new T.CircleGeometry(.2, 20), soilM); soil.rotation.x = -Math.PI / 2; soil.position.y = .4; g.add(soil); part('pots', pot, rim, soil);
    const top = new T.Group(); top.position.y = .4; g.add(top); markDynamic(top);
    if (kind === 'snake') {
      for (let i = 0; i < 9; i++) { const hgt = .55 + Math.random() * .45; const b = new T.Mesh(new T.PlaneGeometry(.07, hgt), snakeM); b.position.set((Math.random() - .5) * .18, hgt / 2, (Math.random() - .5) * .18); b.rotation.y = Math.random() * Math.PI; b.rotation.z = (Math.random() - .5) * .25; top.add(b); }
    } else {
      const stem = new T.Mesh(new T.CylinderGeometry(.02, .03, .55, 8), new T.MeshStandardMaterial({ color: 0x4a3a22 })); stem.position.y = .27; top.add(stem);
      for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + Math.random() * .3; const lf = new T.Mesh(leafG, leafM); const piv = new T.Group(); piv.position.y = .5 + Math.random() * .12; piv.rotation.y = a; top.add(piv); lf.rotation.x = -(.55 + Math.random() * .5); lf.scale.setScalar(1 + Math.random() * .5); piv.add(lf); }
    }
    plants.push({ top, ph: k * 1.7 });
  });
  return plants;
}

/** poussière (discrète) qui monte lentement */
export function buildDust() {
  const N = coarse ? 40 : 70, dp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - .5) * W; dp[i * 3 + 1] = Math.random() * H; dp[i * 3 + 2] = Z0 - Math.random() * L; }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  w.scene.add(new T.Points(dg, new T.PointsMaterial({ color: 0xe8c878, size: .02, transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false })));
  return () => { const a = dg.attributes.position; for (let i = 0; i < N; i++) { let y = a.getY(i) + .003; if (y > H) y = 0; a.setY(i, y); } a.needsUpdate = true; };
}
