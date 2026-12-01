// Curseur Pointeo (ordinateur uniquement) : anneau qui suit la souris + ondes au clic (prototype l. 302–312).
// Commun au site 2D et à la galerie 3D : le canvas est créé s'il n'existe pas dans la page.
import { reduce } from '../config';

export function initCursor(): void {
  if (!matchMedia('(pointer: fine)').matches || reduce) return;
  let pc = document.getElementById('pcur') as HTMLCanvasElement | null;
  if (!pc) { pc = document.createElement('canvas'); pc.id = 'pcur'; pc.setAttribute('aria-hidden', 'true'); document.body.appendChild(pc); }
  const cv = pc, pg = cv.getContext('2d')!, sceneEl = document.getElementById('scene');
  let pw = 0, ph = 0, dpr = 1, mxp = -99, myp = -99, rx = -99, ry = -99, act = 0, hov = false, cleared = false;
  let rip: { x: number; y: number; t: number }[] = [];
  const rs = () => { dpr = Math.min(devicePixelRatio, 2); pw = innerWidth; ph = innerHeight; cv.width = pw * dpr; cv.height = ph * dpr; };
  rs(); addEventListener('resize', rs);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mxp = e.clientX; myp = e.clientY; act = performance.now();
    hov = !!(e.target as Element).closest('button,a') || sceneEl?.style.cursor === 'pointer';
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    rip.push({ x: e.clientX, y: e.clientY, t: performance.now() }); act = performance.now();
  }, { passive: true });
  (function pl() {
    requestAnimationFrame(pl);
    const now = performance.now();
    // souris immobile : on efface une fois puis on ne dessine plus rien
    if (now - act > 1500 && !rip.length) { if (!cleared) { pg.clearRect(0, 0, cv.width, cv.height); cleared = true; } return; }
    cleared = false;
    rx += (mxp - rx) * .22; ry += (myp - ry) * .22;
    pg.setTransform(dpr, 0, 0, dpr, 0, 0); pg.clearRect(0, 0, pw, ph);
    pg.strokeStyle = 'rgba(212,175,90,.9)'; pg.lineWidth = 1.6; pg.beginPath(); pg.arc(rx, ry, hov ? 24 : 16, 0, 7); pg.stroke();
    pg.fillStyle = 'rgba(212,175,90,.12)'; pg.beginPath(); pg.arc(rx, ry, hov ? 24 : 16, 0, 7); pg.fill();
    rip = rip.filter(r => now - r.t < 650);
    rip.forEach(r => {
      const u = (now - r.t) / 650;
      pg.strokeStyle = `rgba(240,211,138,${1 - u})`; pg.lineWidth = 2.4 * (1 - u) + .5;
      pg.beginPath(); pg.arc(r.x, r.y, 8 + u * 46, 0, 7); pg.stroke();
      pg.beginPath(); pg.arc(r.x, r.y, 4 + u * 22, 0, 7); pg.stroke();
    });
  })();
}
