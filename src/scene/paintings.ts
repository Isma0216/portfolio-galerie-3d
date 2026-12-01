// Tableaux animés : 6 œuvres avec cadre doré, cartel, zone cliquable et spot (prototype l. 458–488).
import * as T from 'three';
import { L, W, H, Z0 } from '../config';
import { D } from '../data/fiches';
import { w, type Pic } from './world';
import { tex, canv, fitText, SERIF } from './textures';
import { part } from './parts';


type Painter = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
export const NF = 6;
/** matériau des zones cliquables : jamais dessiné, mais touché par le rayon de la souris */
export const HIT_M = new T.MeshBasicMaterial({ visible: false });

export function buildPaintings(): void {
  const { scene, gold } = w;
  let SHOTS: HTMLImageElement[] = [];
  const paint: Painter[] = [
    // N° 01 : trois fenêtres de navigateur avec les captures des sites clients
    (g, wd) => {
      const win = (k: number, x: number, y: number, ww: number, hh: number) => {
        const im = SHOTS[k], bar = 16; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = '#17140f'; g.fillRect(x, y, ww, hh); g.restore();
        if (im && im.complete && im.naturalWidth) { const da = ww / (hh - bar); let sw = im.naturalWidth, sh = sw / da; if (sh > im.naturalHeight) { sh = im.naturalHeight; sw = sh * da; } g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, x, y + bar, ww, hh - bar); }
        g.fillStyle = '#211c14'; g.fillRect(x, y, ww, bar); g.fillStyle = '#d4af5a'; [0, 1, 2].forEach(j => { g.beginPath(); g.arc(x + 9 + j * 9, y + bar / 2, 2.6, 0, 7); g.fill(); });
        g.fillStyle = 'rgba(212,175,90,.25)'; g.fillRect(x + 40, y + 4, ww - 56, bar - 8); g.strokeStyle = '#d4af5a'; g.lineWidth = 2; g.strokeRect(x, y, ww, hh);
      };
      win(0, 22, 52, 250, 158); win(2, 240, 40, 250, 158); win(1, 111, 150, 290, 184);
      g.fillStyle = '#d4af5a'; g.font = 'italic 600 22px Georgia'; g.textAlign = 'center'; g.fillText('3 sites en ligne', wd / 2, 365);
    },
    // N° 02 : Pointeo, curseur et ondes
    (g, _w, _h, t) => { for (let k = 0; k < 3; k++) { const u = (t * .6 + k / 3) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.arc(220, 170, 20 + u * 150, 0, 7); g.stroke(); } g.globalAlpha = 1; const dx = Math.sin(t * .9) * 30, dy = Math.cos(t * .7) * 16; g.beginPath(); [[220, 170], [220, 300], [255, 268], [278, 320], [298, 311], [276, 262], [318, 262]].forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.closePath(); g.fill(); },
    // N° 03 : pile PHP / MySQL / HTML
    (g, _w, _h, t) => { ['PHP', 'MySQL', 'HTML · CSS'].forEach((n, i) => { const y = 270 - i * 85; g.strokeRect(116, y, 280, 60); g.font = '600 30px Georgia'; g.textAlign = 'center'; g.fillText(n, 256, y + 40); }); const u = (t * .45) % 1; const y = 330 - u * 260; g.beginPath(); g.arc(420, y, 7, 0, 7); g.fill(); g.globalAlpha = .3; g.beginPath(); g.moveTo(420, 330); g.lineTo(420, 70); g.stroke(); g.globalAlpha = 1; },
    // N° 04 : Sketchbound voilé
    (g, wd, h, t) => { const o = (t * 10) % 24; for (let x = -h - 24; x < wd; x += 24) { g.globalAlpha = .22; g.beginPath(); g.moveTo(x + o, h); g.lineTo(x + o + h * .8, 0); g.stroke(); } g.globalAlpha = .75 + .25 * Math.sin(t * 1.5); g.font = 'italic 600 52px Georgia'; g.textAlign = 'center'; g.fillText('Œuvre en cours', wd / 2, h / 2 + 12); g.globalAlpha = 1; g.font = '20px Arial'; g.fillStyle = '#a39a8a'; g.fillText('DÉVOILEMENT PROCHAIN', wd / 2, h / 2 + 52); },
    // parcours : frise
    (g, _w, _h, t) => { g.beginPath(); g.moveTo(50, 200); g.lineTo(462, 200); g.stroke(); const u = (t * .25) % 1; g.globalAlpha = .25; g.fillRect(50, 196, 412 * u, 8); g.globalAlpha = 1; ['BTS', 'C-SRD', 'ESGI', 'Mistigri'].forEach((n, i) => { const x = 80 + i * 117; const on = (x - 50) / 412 <= u; g.save(); g.translate(x, 200); g.rotate(Math.PI / 4); const s = on ? 12 : 8; g.fillRect(-s, -s, s * 2, s * 2); g.restore(); g.font = '24px Georgia'; g.textAlign = 'center'; g.fillText(n, x, i % 2 ? 160 : 250); }); },
    // ce portfolio : couloir en perspective
    (g, _w, _h, t) => {
      const vx = 256, vy = 170; [[0, 0], [512, 0], [0, 384], [512, 384]].forEach(([x, y]) => { g.globalAlpha = .5; g.beginPath(); g.moveTo(x, y); g.lineTo(vx + (x - vx) * .18, vy + (y - vy) * .18); g.stroke(); }); g.globalAlpha = 1; g.strokeRect(vx - 46, vy - 35, 92, 70);
      for (let k = 0; k < 3; k++) { const u = ((t * .18 + k / 3) % 1), sc = .25 + u * .75; g.globalAlpha = Math.min(1, u * 2); [-1, 1].forEach(sd => { const fx = vx + sd * (70 + sc * 150), fy = vy - sc * 40; g.strokeRect(fx - sc * 28, fy, sc * 56, sc * 44); }); }
      g.globalAlpha = 1; g.font = 'italic 600 30px Georgia'; g.textAlign = 'center'; g.fillText('Three.js', vx, 360);
    },
  ];
  { const p = paint[4]; paint[4] = paint[5]; paint[5] = p; } // N° 05 = portfolio, N° 06 = parcours

  const Fz = w.Fz = [] as World['Fz'], spots = w.spots = [] as T.SpotLight[], hits = w.hits = [] as T.Mesh[], pics = w.pics = [] as Pic[];
  w.drawPic = (i, t) => {
    const o = pics[i], g = o.g, wd = 512, h = 384; g.fillStyle = '#17140f'; g.fillRect(0, 0, wd, h);
    const r = g.createRadialGradient(wd / 2, h / 2, 40, wd / 2, h / 2, wd * .7); r.addColorStop(0, 'rgba(212,175,90,.08)'); r.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = r; g.fillRect(0, 0, wd, h);
    g.strokeStyle = '#d4af5a'; g.fillStyle = '#d4af5a'; g.lineWidth = 4; paint[i](g, wd, h, t); o.t.needsUpdate = true;
  };
  SHOTS = ['/media/impact-academie-92.webp', '/media/acsc92.webp', '/media/imserada.webp'].map(src => { const im = new Image(); im.src = src; im.onload = () => { if (pics[0]) w.drawPic(0, 0); }; return im; });

  D.slice(0, NF).forEach((d, i) => {
    const s = i % 2 ? 1 : -1, z = Z0 - 10 - i * 6.2, x = s * (W / 2 - .06); Fz.push({ x, z, s });
    const o = canv(512, 384); pics.push(o); w.drawPic(i, 0);
    const grp = new T.Group(); grp.position.set(x, 1.85, z); grp.rotation.y = -s * Math.PI / 2;
    const fw = 2.3, fh = 1.72;
    const cm = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshStandardMaterial({ map: o.t, roughness: .8, emissive: 0xffffff, emissiveMap: o.t, emissiveIntensity: .12 })); cm.position.z = .04; grp.add(cm);
    [[0, fh / 2 + .07, fw + .28, .14], [0, -fh / 2 - .07, fw + .28, .14], [fw / 2 + .07, 0, .14, fh], [-fw / 2 - .07, 0, .14, fh]].forEach(([a, b, c, e]) => { const m = new T.Mesh(new T.BoxGeometry(c, e, .12), gold); m.position.set(a, b, .06); grp.add(m); part('cadres', m); });
    const ct = tex((g, wd, h) => { g.fillStyle = '#ece3cf'; g.fillRect(0, 0, wd, h); g.strokeStyle = '#b89a55'; g.lineWidth = 4; g.strokeRect(6, 6, wd - 12, h - 12); g.fillStyle = '#7a5d24'; g.font = '600 46px ' + SERIF; g.fillText(d.num, 40, 82); g.fillStyle = '#16130f'; fitText(g, d.name, 40, 160, wd - 80, 76, '600', SERIF); }, 800, 260);
    const cart = new T.Mesh(new T.PlaneGeometry(.62, .2), new T.MeshStandardMaterial({ map: ct, roughness: .9 })); cart.position.set(fw / 2 + .55, -fh / 2 + .1, .03); grp.add(cart);
    scene.add(grp);
    const hit = new T.Mesh(new T.PlaneGeometry(fw + .3, fh + .3), HIT_M); hit.position.z = .08; hit.userData.i = i; grp.add(hit); hits.push(hit);
    const sp = new T.SpotLight(0xffd892, 0, 8, .55, .6, 1.4); sp.position.set(-s * .4, H - .15, z + .6); sp.target.position.set(x, 1.85, z); scene.add(sp, sp.target); spots.push(sp);
  });

  // mur du fond : œuvre N° 07 (contact)
  Fz.push({ x: 0, z: Z0 - L, s: 0, end: true });
  { const hit = new T.Mesh(new T.PlaneGeometry(W, H), HIT_M); hit.position.set(0, H / 2, Z0 - L + .05); hit.userData.i = NF; scene.add(hit); hits.push(hit); }
}
import type { World } from './world';
