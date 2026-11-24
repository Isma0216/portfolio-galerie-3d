// Petit message en haut de l'écran (prototype l. 275).
import { $ } from './dom';
const toastEl = $('toast');
let toastT = 0;
export function toast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => toastEl.classList.remove('on'), 3200);
}
