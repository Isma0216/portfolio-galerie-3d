// Logos et écritures aux murs / au sol, configurés dans data/refs.ts (prototype l. 522–537).
import * as T from 'three';
import { W, Z0 } from '../config';
import { REFS } from '../data/refs';
import { w } from './world';
import { tex } from './textures';

export function buildRefs(): void {
  const { scene, gold } = w;
  const loader = new T.TextureLoader();
  REFS.forEach(r => {
    const z = Z0 - r.z; let m: T.Object3D;
    if (r.kind === 'image' && r.src) {
      const wd = r.w || 1; const grp = new T.Group(); m = grp;
      const img = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ transparent: true, roughness: .6, alphaTest: .02 })); img.position.z = .02; grp.add(img);
      const bg = r.bg ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: r.bg, roughness: .7 })) : null; if (bg) { bg.position.z = .01; grp.add(bg); }
      loader.load(r.src, t => {
        t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; img.material.map = t; img.material.needsUpdate = true;
        const a = t.image.height / t.image.width; img.scale.set(wd, wd * a, 1);
        if (bg) bg.scale.set(wd + .14, wd * a + .14, 1);
        const pad = bg ? .07 : .04;
        [[0, wd * a / 2 + pad, wd + pad * 2 + .04, .03], [0, -wd * a / 2 - pad, wd + pad * 2 + .04, .03], [wd / 2 + pad, 0, .03, wd * a + pad * 2], [-wd / 2 - pad, 0, .03, wd * a + pad * 2]].forEach(([x, y, ww, hh]) => {
          if (!bg && !r.frame) return; const f = new T.Mesh(new T.BoxGeometry(ww, hh, .03), gold); f.position.set(x, y, .02); grp.add(f);
        });
      });
    } else if (r.kind === 'medaillon') {
      const t = tex((g, wd, h) => {
        g.fillStyle = '#14110d'; g.beginPath(); g.arc(wd / 2, h / 2, wd / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#d4af5a'; g.lineWidth = 8; g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(wd / 2, h / 2, wd / 2 - 26, 0, 7); g.stroke();
        g.fillStyle = '#e2c275'; g.textAlign = 'center'; const text = r.text || ''; const words = text.split(' ');
        const lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [text];
        g.font = '600 ' + (lines[0].length > 10 ? 40 : 54) + 'px Georgia'; lines.forEach((l, k) => g.fillText(l, wd / 2, h / 2 + 16 + (k - (lines.length - 1) / 2) * 52));
      }, 400, 400);
      m = new T.Mesh(new T.CircleGeometry(.42, 64), new T.MeshStandardMaterial({ map: t, transparent: true, metalness: .3, roughness: .5 }));
    } else {
      const t = tex((g, wd, h) => { g.fillStyle = r.color || '#d4af5a'; g.textAlign = 'center'; g.font = r.font || 'italic 600 64px Georgia'; if (r.color) g.globalAlpha = .85; g.fillText(r.text || '', wd / 2, h / 2 + 22); }, 1024, 160);
      const sc = r.scale || 1;
      m = new T.Mesh(new T.PlaneGeometry((r.where === 'sol' ? 3.6 : 2.6) * sc, (r.where === 'sol' ? .56 : .4) * sc), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: r.where === 'sol' ? .75 : 1, depthWrite: false }));
    }
    if (r.where === 'sol') { m.rotation.x = -Math.PI / 2; m.position.set(0, .015, z); }
    else { const s = r.where === 'mur-droit' ? 1 : -1; m.rotation.y = -s * Math.PI / 2; m.position.set(s * (W / 2 - .03), r.y || (r.kind === 'texte' ? 3.3 : 2.2), z); }
    scene.add(m);
  });
}
