// Textures dessinées en canvas (prototype l. 356–360).
import * as T from 'three';
import { w } from './world';

export const SERIF = 'Georgia,"Times New Roman","Liberation Serif",serif';

export function canv(wd: number, h: number) {
  const c = document.createElement('canvas'); c.width = wd; c.height = h;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = w.renderer.capabilities.getMaxAnisotropy();
  return { c, g: c.getContext('2d')!, t };
}

export function fitText(g: CanvasRenderingContext2D, txt: string, x: number, y: number, maxW: number, size: number, wt: string, fam: string): void {
  let s = size; g.font = wt + ' ' + s + 'px ' + fam;
  while (g.measureText(txt).width > maxW && s > 14) { s -= 2; g.font = wt + ' ' + s + 'px ' + fam; }
  g.fillText(txt, x, y);
}

export function tex(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, wd = 512, h = 384): T.CanvasTexture {
  const o = canv(wd, h); draw(o.g, wd, h); o.t.needsUpdate = true; return o.t;
}

/** halo doré radial réutilisé par les sprites (lune, appliques, flammes…) */
export function makeGlow(): T.CanvasTexture {
  return tex((g, wd, h) => { const r = g.createRadialGradient(wd / 2, h / 2, 0, wd / 2, h / 2, wd / 2); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = r; g.fillRect(0, 0, wd, h); }, 128, 128);
}
