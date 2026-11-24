// Panneau des fiches + menu du bas (prototype l. 237–255, 280, 291–292).
import { D, NMAIN } from '../data/fiches';
import { ui } from '../core/state';
import { emit } from '../core/events';
import { stopTour } from './tour';
import { found } from './secrets';
import { sheetSwipe } from './swipe-close';
import { $ } from './dom';

const panel = $('panel'), nav = $('nav');
let navBtns: HTMLElement[] = [];
let openedAt = 0;
/** appelés juste avant la fermeture d'une fiche (la caméra se replace devant l'œuvre) */
const beforeClose: (() => void)[] = [];
export const onBeforeClose = (fn: () => void) => beforeClose.push(fn);

export function show(i: number): void {
  if (ui.open && ui.cur !== i) emitClose();
  ui.cur = i; ui.open = true; openedAt = performance.now();
  const main = ui.cur < NMAIN, pv = (ui.cur + NMAIN - 1) % NMAIN, nx = (ui.cur + 1) % NMAIN;
  panel.innerHTML = `${ui.touring ? '<div class="tbar"></div>' : ''}<button class="close" id="cls">← Retour à la galerie</button>${D[ui.cur].html}${main ? `<div class="pnav"><button id="pp">← ${D[pv].name}</button><button id="pn">${D[nx].name} →</button></div>` : ''}`;
  panel.classList.add('open'); panel.scrollTop = 0;
  navBtns.forEach((b, k) => b.classList.toggle('on', k === ui.cur));
  $('cls').onclick = () => { stopTour(); closeP(); };
  if (main) { $('pp').onclick = () => userShow(pv); $('pn').onclick = () => userShow(nx); }
  emit('fiche:open', { id: D[i].id, source: ui.touring ? 'visite-guidee' : 'visiteur' });
}

function emitClose(): void {
  emit('fiche:close', { id: D[ui.cur].id, secondes: Math.round((performance.now() - openedAt) / 1000) });
}

export function closeP(): void {
  if (ui.open) { beforeClose.forEach(f => f()); emitClose(); }
  ui.open = false; panel.classList.remove('open'); navBtns.forEach(b => b.classList.remove('on'));
}

/** ouverture demandée par le visiteur : arrête la visite guidée ; les références comptent comme secrets (l. 280) */
export function userShow(i: number): void {
  if (i === NMAIN) found('fourche');
  if (i === NMAIN + 1) found('hache');
  if (i === NMAIN + 2) found('etoile');
  stopTour(); show(i);
}

export function initPanel(): void {
  nav.innerHTML = D.slice(0, NMAIN).map((d, i) => `<button data-i="${i}">${d.name}</button>`).join('');
  navBtns = [...nav.children] as HTMLElement[];
  nav.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (b) userShow(+b.dataset.i!); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { stopTour(); if (ui.open) closeP(); } });
  // clic à côté de la fiche = fermeture (l. 291)
  document.addEventListener('click', e => {
    if (!ui.open) return;
    if ((e.target as Element).closest('aside,nav,#mbar,#plan,.hbtns,#secrets,#seclist,#scene,#simple,#toast,#curtain')) return;
    stopTour(); closeP();
  });
  // miniatures : agrandir / réduire (l. 292)
  panel.addEventListener('click', e => { const im = (e.target as Element).closest('.thumbs img'); if (im) im.classList.toggle('big'); });
  sheetSwipe(panel, () => { stopTour(); closeP(); });
}
