// Compteur de secrets « ★ x / 7 », sauvegardé en localStorage (prototype l. 269–279).
import { SECRETS, STORAGE_KEY, type SecretKey } from '../data/secrets';
import { emit } from '../core/events';
import { toast } from './toast';
import { $ } from './dom';

let foundS: string[] = [];
try { foundS = (JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as string[]).filter(k => SECRETS.some(s => s[0] === k)); } catch { /* stockage bloqué */ }
const secBtn = $<HTMLButtonElement>('secrets'), secList = $('seclist');

function renderSecrets(): void {
  const n = foundS.length, all = n === SECRETS.length;
  secBtn.querySelector('span')!.textContent = `${n} / ${SECRETS.length}`;
  secBtn.classList.toggle('all', all);
  secBtn.setAttribute('aria-label', `Secrets trouvés : ${n} sur ${SECRETS.length}`);
  secList.innerHTML = `<p class="sh">${all ? 'Tous les secrets sont trouvés. Bravo, explorateur !' : 'Secrets de la galerie'}</p><ul>${SECRETS.map(([k, l]) => foundS.includes(k) ? `<li class="ok">✦ ${l}</li>` : '<li>✧ ???</li>').join('')}</ul>`;
}

export function found(k: SecretKey): void {
  if (foundS.includes(k)) return;
  foundS.push(k);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(foundS)); } catch { /* ignoré */ }
  renderSecrets();
  const l = SECRETS.find(s => s[0] === k)![1];
  toast(foundS.length === SECRETS.length ? `✦ Dernier secret : ${l} — tous trouvés !` : `✦ Secret trouvé : ${l} (${foundS.length}/${SECRETS.length})`);
  emit('secret', { id: k, total: foundS.length });
}

export function initSecrets(): void {
  secBtn.onclick = e => { e.stopPropagation(); secList.classList.toggle('open'); };
  document.addEventListener('click', e => { if (!(e.target as Element).closest('#seclist,#secrets')) secList.classList.remove('open'); });
  renderSecrets();
}
