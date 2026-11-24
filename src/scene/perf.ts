// Mesure des performances : ajoute ?perf à l'adresse pour afficher FPS, temps par image, appels de dessin, triangles, lumières.
import { w } from './world';

export const PERF = new URLSearchParams(location.search).has('perf');
const frames: number[] = [];
let el: HTMLDivElement | null = null, last = 0, shown = 0;

export function perfFrame(now: number): void {
  if (last) frames.push(now - last);
  last = now;
  if (frames.length > 120) frames.shift();
  if (!PERF || now - shown < 500) return;
  shown = now;
  const ms = frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length);
  const info = w.renderer.info.render;
  let lights = 0; w.scene.traverse(o => { if ((o as { isLight?: boolean }).isLight && o.visible) lights++; });
  const stats = { fps: Math.round(1000 / ms), ms: +ms.toFixed(1), drawCalls: info.calls, triangles: info.triangles, lights, pixelRatio: w.renderer.getPixelRatio() };
  (window as unknown as { __perf: typeof stats }).__perf = stats;
  if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;font:12px monospace;color:#9dffb0;background:rgba(0,0,0,.7);padding:6px 8px;pointer-events:none;white-space:pre'; document.body.appendChild(el); }
  el.textContent = `${stats.fps} fps · ${stats.ms} ms\n${stats.drawCalls} dessins · ${stats.triangles} tri\n${stats.lights} lumières · dpr ${stats.pixelRatio}`;
}
