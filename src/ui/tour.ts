// Visite guidée : la caméra passe d'œuvre en œuvre toute seule, 8 s par œuvre (prototype l. 262–267, 293).
import { NMAIN } from '../data/fiches';
import { ui } from '../core/state';
import { emit } from '../core/events';
import { show, closeP } from './panel';
import { closePlan } from './plan';

export const TOUR_MS = 8000;
let tourBtns: HTMLElement[] = [];
let tourT = 0;

function tourStep(i: number): void {
  if (!ui.touring) return;
  show(i);
  clearTimeout(tourT);
  tourT = window.setTimeout(() => { if (i + 1 < NMAIN) tourStep(i + 1); else { stopTour(true); closeP(); } }, TOUR_MS);
}

export function startTour(): void {
  closePlan();
  ui.touring = true; document.body.classList.add('touring');
  tourBtns.forEach(b => { b.classList.add('on'); b.querySelector('span')!.textContent = 'Arrêter la visite'; });
  emit('tour:start', {});
  tourStep(0);
}

export function stopTour(complete = false): void {
  if (!ui.touring) return;
  ui.touring = false; clearTimeout(tourT); document.body.classList.remove('touring');
  tourBtns.forEach(b => { b.classList.remove('on'); b.querySelector('span')!.textContent = 'Visite guidée'; });
  const tb = document.querySelector('#panel .tbar'); if (tb) tb.remove();
  emit('tour:end', { complete });
}

export function initTour(): void {
  tourBtns = [...document.querySelectorAll<HTMLElement>('.tourbtn')];
  tourBtns.forEach(b => b.onclick = () => ui.touring ? (stopTour(), closeP()) : startTour());
}
