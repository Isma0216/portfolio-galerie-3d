// Rideau HTML/CSS : visible tout de suite, la 3D se charge derrière (prototype l. 326–342).
import { ui } from '../core/state';
import { emit } from '../core/events';
import { $ } from './dom';
import { flag, ENTREE_AUTO_3D } from '../transition/rideau';

/** arrivée depuis le site 2D (bouton « Site en 3D ») : la galerie s'ouvre toute seule dès qu'elle est prête */
const autoEnter = flag(ENTREE_AUTO_3D);

const enterBtn = $<HTMLButtonElement>('enterBtn'), bar = $('loadbar');
const enterHooks: (() => void)[] = [];

export function setProgress(p: number): void { bar.style.transform = 'scaleX(' + p.toFixed(3) + ')'; }
export function onEnter(fn: () => void): void { enterHooks.push(fn); }

function enter(): void {
  if (ui.entered || !ui.ready) return;
  ui.entered = true;
  document.body.classList.remove('pre');
  document.body.classList.add('in');
  emit('enter', {});
  enterHooks.forEach(f => f());
}

export function setReady(): void {
  ui.ready = true;
  enterBtn.disabled = false;
  enterBtn.textContent = 'Entrer dans la galerie';
  setProgress(1);
  if (autoEnter && !document.body.classList.contains('nogl')) setTimeout(enter, 350);
}

/** WebGL indisponible : on passe en mode « sans 3D » (menu + fiches) */
export function noGL(): void {
  document.body.classList.add('nogl');
  emit('webgl:indisponible', {});
  setReady();
}

export function initCurtain(): void {
  enterBtn.onclick = enter;
  $('curtain').addEventListener('click', e => { if (e.target === enterBtn || (e.target as Element).closest('[data-go2d]')) return; enter(); });
  addEventListener('wheel', e => { if (!ui.entered && e.deltaY < 0) enter(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Enter' && !ui.entered) enter(); });
}
