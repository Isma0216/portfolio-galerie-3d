// Mise à jour des effets et de la vie sonore, une fois par image (prototype l. 777–824).
import { reduce } from '../../config';
import { AU, sfx } from '../../audio/engine';
import { w } from '../world';
import { FZ } from '../fountain';
import { updBubble } from '../aliens/talk';
import { updPhotographer } from '../aliens/photographer';
import { updMissile, updDisco } from './eggs';
import type { Sky } from '../sky';
import type { Bench } from '../bench';

export function makeFx(sky: Sky, bench: Bench, updJets: (t: number) => void) {
  return function fxUpdate(t: number, dt: number): void {
    const camPos = w.camPos;
    updBubble(t);
    // fontaine + son de l'eau + pas
    if (!reduce) updJets(t);
    if (AU.on && AU.water) { const d = Math.hypot(camPos.x, camPos.z - FZ); AU.water.gain.value = Math.max(0, 1 - d / 10) * .06; const st = Math.floor(w.bob / Math.PI); if (st !== AU.lastStep) { AU.lastStep = st; sfx('step', .8); } }
    // ambiance sonore : conversations d'aliens, bips lointains, fusée
    if (AU.on && w.disco <= 0) {
      if (!AU.next) AU.next = { chat: t + 3, beep: t + 7 };
      if (t > AU.next.chat) {
        AU.next.chat = t + 5 + Math.random() * 9;
        const near = w.npcs.map(n => ({ n, d: n.g.position.distanceTo(camPos) })).filter(o => o.d < 11).sort((a, b) => a.d - b.d);
        if (near.length) {
          const a = near[Math.floor(Math.random() * Math.min(3, near.length))], v = Math.max(.15, 1 - a.d / 11) * .8, pa = (a.n.g.position.x - camPos.x) / 3; sfx('chat', v, pa);
          if (near.length > 1 && Math.random() < .75) { const b2 = near.find(o => o !== a) || a; setTimeout(() => { if (AU.on) sfx('chat2', Math.max(.15, 1 - b2.d / 11) * .8, (b2.n.g.position.x - camPos.x) / 3); }, 700 + Math.random() * 900); }
        }
      }
      if (t > AU.next.beep) { AU.next.beep = t + 9 + Math.random() * 12; sfx('beep', .5, (Math.random() - .5) * 1.6); }
      if (sky.rocket.visible && !AU.rk) sfx('rocket', .35, (sky.rk.a.x > 0 ? .7 : -.7));
      AU.rk = sky.rocket.visible;
    }
    bench.update(t);
    updPhotographer(t);
    updMissile(t, dt);
    updDisco(t, dt);
  };
}
