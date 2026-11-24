// Couloir : murs texturés (lambris + damassé), sol, tapis doré, mur du fond « En travaux », mur d'entrée (prototype l. 364–410).
import * as T from 'three';
import { L, W, H, Z0 } from '../config';
import { CONTACT } from '../data/contact';
import { w } from './world';
import { tex } from './textures';
import { part } from './parts';


export function buildCorridor(): { endW: T.Mesh } {
  const { scene, gold } = w;
  // murs texturés : lambris bas + tenture damassée
  const wallT = tex((g, wd, h) => {
    g.fillStyle = '#19150f'; g.fillRect(0, 0, wd, h);
    g.fillStyle = 'rgba(255,255,255,.018)'; for (let x = 0; x < wd; x += 3) g.fillRect(x, 0, 1, h);
    const motif = (cx: number, cy: number) => {
      g.save(); g.translate(cx, cy); g.strokeStyle = 'rgba(212,175,90,.10)'; g.lineWidth = 3; g.beginPath();
      for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.moveTo(0, 0); g.bezierCurveTo(18, -14, 34, -6, 30, 16); g.moveTo(0, 0); g.quadraticCurveTo(-6, -30, 0, -44); }
      g.stroke(); g.fillStyle = 'rgba(212,175,90,.12)'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore();
    };
    const top = h - Math.round(h * .75 / 4.4);
    for (let y = 50, r = 0; y < top - 40; y += 110, r++) for (let x = (r % 2 ? 64 : 0); x < wd + 64; x += 128) motif(x, y);
    g.fillStyle = '#0f0d0a'; g.fillRect(0, top, wd, h - top);
    for (let x = 0; x < wd; x += 256) { g.strokeStyle = 'rgba(212,175,90,.22)'; g.lineWidth = 2; g.strokeRect(x + 18, top + 22, 220, h - top - 44); g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeRect(x + 26, top + 30, 204, h - top - 60); }
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.45)'); v.addColorStop(.3, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, wd, top);
  }, 1024, 768);
  wallT.wrapS = T.RepeatWrapping; wallT.repeat.set(L / 4, 1);
  const wallM = new T.MeshStandardMaterial({ map: wallT, bumpMap: wallT, bumpScale: .015, roughness: .82 });
  const floor = new T.Mesh(new T.PlaneGeometry(W, L), new T.MeshStandardMaterial({ color: 0x0d0c0a, roughness: .3, metalness: .45 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, Z0 - L / 2); scene.add(floor); part('couloir', floor);
  [-1, 1].forEach(s => {
    const m = new T.Mesh(new T.PlaneGeometry(L, H), wallM); m.rotation.y = -s * Math.PI / 2; m.position.set(s * W / 2, H / 2, Z0 - L / 2); scene.add(m); part('couloir', m);
    [.06, .75, 3.7].forEach(y => { const r = new T.Mesh(new T.BoxGeometry(.04, y === .75 ? .05 : .03, L), gold); r.position.set(s * (W / 2 - .02), y, Z0 - L / 2); scene.add(r); part('couloir', r); });
    const top = new T.Mesh(new T.BoxGeometry(.3, .12, L), gold); top.position.set(s * (W / 2 + .1), H, Z0 - L / 2); scene.add(top); part('couloir', top);
  });

  // tapis doré
  const rugT = tex((g, wd, h) => {
    g.fillStyle = '#9c7a34'; g.fillRect(0, 0, wd, h); g.fillStyle = '#7a5d24'; g.fillRect(0, 0, 26, h); g.fillRect(wd - 26, 0, 26, h);
    g.fillStyle = '#d4af5a'; g.fillRect(30, 0, 6, h); g.fillRect(wd - 36, 0, 6, h); g.strokeStyle = '#c9a24e'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(wd / 2, 20); g.lineTo(wd - 70, h / 2); g.lineTo(wd / 2, h - 20); g.lineTo(70, h / 2); g.closePath(); g.stroke();
    g.fillStyle = '#e2c275'; g.save(); g.translate(wd / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-16, -16, 32, 32); g.restore();
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 500; i++) g.fillRect(Math.random() * wd, Math.random() * h, 2, 2);
  }, 256, 256);
  rugT.wrapS = rugT.wrapT = T.RepeatWrapping; rugT.repeat.set(1, L / 2.2);
  const rug = new T.Mesh(new T.PlaneGeometry(2.2, L - .4), new T.MeshStandardMaterial({ map: rugT, roughness: .95 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, .006, Z0 - L / 2 - .2); scene.add(rug);
  w.rug = rug;

  // fond : mur « en travaux » avec les coordonnées (contact)
  const endT = tex((g, wd, h) => {
    g.fillStyle = '#14110d'; g.fillRect(0, 0, wd, h);
    for (let y = 0; y < h * .83; y += 34) for (let x = (y / 34 % 2 ? -40 : 0); x < wd; x += 80) { g.fillStyle = 'rgba(255,255,255,' + (.015 + Math.random() * .025) + ')'; g.fillRect(x + 3, y + 3, 74, 28); }
    g.fillStyle = '#0f0d0a'; g.fillRect(0, h * .83, wd, h * .17);
    const px = 170, py = 40, pw = wd - 340, ph = h * .56; g.fillStyle = '#0b0a08'; g.fillRect(px, py, pw, ph);
    const hz = (y: number, hh: number) => { g.save(); g.beginPath(); g.rect(px, y, pw, hh); g.clip(); for (let x = px - hh; x < px + pw + hh; x += 44) { g.fillStyle = '#d4af5a'; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x + 22, y + hh); g.lineTo(x + 22 + hh, y); g.lineTo(x + hh, y); g.fill(); } g.restore(); };
    hz(py, 34); hz(py + ph - 34, 34); g.strokeStyle = '#d4af5a'; g.lineWidth = 4; g.strokeRect(px, py, pw, ph);
    g.textAlign = 'center'; g.fillStyle = '#e2c275'; g.font = '600 92px Georgia'; g.fillText('EN TRAVAUX', wd / 2, py + 150);
    g.fillStyle = '#c9bfa9'; g.font = 'italic 34px Georgia'; g.fillText('La prochaine œuvre est en construction… et ce sera peut-être la vôtre.', wd / 2, py + 205);
    g.fillStyle = '#d4af5a'; g.fillRect(wd / 2 - 60, py + 232, 120, 3);
    g.fillStyle = '#f3ecdd'; g.font = '600 50px Georgia'; g.fillText(CONTACT.nom, wd / 2, py + 300);
    g.font = '40px Arial'; g.fillStyle = '#e2c275'; g.fillText(CONTACT.tel, wd / 2, py + 352); g.fillText(CONTACT.mail, wd / 2, py + 404);
  }, 1600, 1100);
  const endW = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: endT, roughness: .85 }));
  endW.position.set(0, H / 2, Z0 - L); scene.add(endW);
  const endSp = new T.SpotLight(0xffd892, 2.5, 14, .6, .7, 1.3); endSp.userData.baked = true; endSp.position.set(0, H - .2, Z0 - L + 5); endSp.target = endW; scene.add(endSp);

  // mur d'entrée + cadre doré
  const fs = new T.Shape(); fs.moveTo(-12, 0); fs.lineTo(12, 0); fs.lineTo(12, 9); fs.lineTo(-12, 9); fs.closePath();
  const op = new T.Path(); op.moveTo(-W / 2, 0); op.lineTo(-W / 2, H); op.lineTo(W / 2, H); op.lineTo(W / 2, 0); op.closePath(); fs.holes.push(op);
  const front = new T.Mesh(new T.ShapeGeometry(fs), new T.MeshStandardMaterial({ color: 0x100e0b, roughness: .8, side: T.DoubleSide })); front.position.z = Z0; scene.add(front); part('couloir', front);
  [[0, H + .12, W + .5, .24], [-W / 2 - .12, H / 2, .24, H], [W / 2 + .12, H / 2, .24, H]].forEach(([x, y, ww, hh]) => { const m = new T.Mesh(new T.BoxGeometry(ww, hh, .2), gold); m.position.set(x, y, Z0 + .05); scene.add(m); part('couloir', m); });
  return { endW };
}
