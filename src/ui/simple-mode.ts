// Mode simple : une page classique sans 3D ; rendu et son en pause (prototype l. 282–289).
import { D, NMAIN } from '../data/fiches';
import { ui } from '../core/state';
import { emit } from '../core/events';
import { stopTour } from './tour';
import { closeP } from './panel';
import { closePlan } from './plan';
import { $ } from './dom';

const simple = $('simple');
const hooks: ((on: boolean) => void)[] = [];
/** la scène s'abonne pour couper le son quand le mode simple est ouvert */
export const onSimple = (fn: (on: boolean) => void) => hooks.push(fn);

function openSimple(from: 'rideau' | 'galerie'): void {
  ui.simpleOn = true; stopTour(); if (ui.open) closeP(); closePlan();
  simple.classList.add('open'); document.body.classList.add('simple');
  hooks.forEach(f => f(true));
  simple.scrollTop = 0; simple.querySelector<HTMLElement>('.sclose')!.focus();
  emit('simple:open', { depuis: from });
}
function closeSimple(): void {
  ui.simpleOn = false; simple.classList.remove('open'); document.body.classList.remove('simple');
  hooks.forEach(f => f(false));
  simple.querySelectorAll('video').forEach(v => v.pause());
}

export function initSimple(): void {
  $('sbody').innerHTML = D.slice(0, NMAIN).map(d => `<section class="sitem">${d.html}</section>`).join('')
    + `<section class="sitem"><p class="eb">CLINS D’ŒIL</p><h2>Petites <em>références</em></h2><p class="lead">Cachées dans la galerie 3D : à vous de les trouver.</p>${D.slice(NMAIN).map(d => `<div class="item"><h3>${d.name}</h3></div>`).join('')}</section>`;
  document.querySelectorAll('.simplebtn').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); openSimple((b as Element).closest('#curtain') ? 'rideau' : 'galerie');
  }));
  simple.querySelector<HTMLElement>('.sclose')!.onclick = closeSimple;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.simpleOn) closeSimple(); });
}
