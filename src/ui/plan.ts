// Plan de la galerie (téléphone) : bouton ☰ pour aller directement à une œuvre (prototype l. 256–261).
import { D, NMAIN } from '../data/fiches';
import { ui } from '../core/state';
import { closeP, userShow } from './panel';
import { sheetSwipe } from './swipe-close';
import { $ } from './dom';

const plan = $('plan'), plist = $('plist');
export const closePlan = () => plan.classList.remove('open');

export function initPlan(): void {
  plist.innerHTML = D.slice(0, NMAIN).map((d, i) => `<li><button data-i="${i}"><span class="pn">${d.num.replace('N° ', '')}</span><span><b>${d.name}</b><small>${(d.sub || '').toUpperCase()}</small></span></button></li>`).join('');
  $('mplan').onclick = () => { if (ui.open) closeP(); plan.classList.add('open'); };
  $('pclose').onclick = closePlan;
  plist.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; closePlan(); userShow(+b.dataset.i!); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePlan(); });
  sheetSwipe(plan, closePlan);
}
