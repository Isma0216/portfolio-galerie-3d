// Aliens qui parlent : bulle au clic, phrases par type, avec des indices pour les secrets (prototype l. 826–842).
import * as T from 'three';
import { LINES, type TalkKind } from '../../data/phrases';
import { ui } from '../../core/state';
import { found } from '../../ui/secrets';
import { sfx } from '../../audio/engine';
import { w, elapsed, type Npc } from '../world';
import { parts } from './alien';

export interface Talker { g: T.Group; kind: TalkKind; n?: Npc }
export const talkers: Talker[] = [];
const bubble = document.getElementById('bubble')!;
let talk: { tk: Talker; t: number; dur: number } | null = null;
const lastLine: Partial<Record<TalkKind, number>> = {};
const bv = new T.Vector3();

export function buildTalkers(): void {
  w.npcs.forEach(n => { const sp = w.special.find(x => x.n === n); talkers.push({ g: n.g, kind: sp ? (sp.kind === 'ball' ? 'basket' : sp.kind) : 'visiteur', n }); });
  w.workers.forEach(wk => talkers.push({ g: wk.a, kind: 'ouvrier' }));
}

export function say(tk: Talker): void {
  const L = LINES[tk.kind]; let i: number;
  do { i = Math.floor(Math.random() * L.length); } while (L.length > 1 && i === lastLine[tk.kind]);
  lastLine[tk.kind] = i;
  bubble.innerHTML = '<b></b>'; bubble.lastChild!.textContent = tk.kind === 'ouvrier' ? 'OUVRIER DU CHANTIER' : 'VISITEUR DE PASSAGE'; bubble.appendChild(document.createTextNode(L[i]));
  talk = { tk, t: elapsed(), dur: Math.max(3.5, L[i].length * .065) }; bubble.classList.add('on');
  if (tk.n) { tk.n.target = null; tk.n.wait = Math.max(tk.n.wait, talk.dur); tk.n.lookCam = true; }
  sfx(Math.random() < .5 ? 'chat' : 'chat2', .6); found('alien');
}

export function updBubble(t: number): void {
  if (!talk) return;
  if (t - talk.t > talk.dur || ui.open) { bubble.classList.remove('on'); if (talk.tk.n) talk.tk.n.lookCam = false; talk = null; return; }
  parts(talk.tk.g).head.getWorldPosition(bv); bv.y += .45; bv.project(w.cam);
  if (bv.z > 1) { bubble.classList.remove('on'); return; }
  bubble.classList.add('on');
  bubble.style.left = Math.max(140, Math.min(innerWidth - 140, (bv.x + 1) / 2 * innerWidth)) + 'px';
  bubble.style.top = Math.max(90, (1 - bv.y) / 2 * innerHeight) + 'px';
}
