/* ===== Son d'ambiance (pas de musique) : tout est synthétisé, rien à télécharger ===== (prototype l. 657–701)
   Coupé par défaut. Retirés à la demande d'Ismaël : le vaisseau qui passe et l'accélération. */
import { ui } from '../core/state';
import { emit } from '../core/events';
import { onSimple } from '../ui/simple-mode';

export type SfxKind = 'boom' | 'whoosh' | 'pop' | 'crackle' | 'shutter' | 'laser' | 'rocket' | 'chat' | 'chat2' | 'zap' | 'warp' | 'clank' | 'beep' | 'step';

export const AU: {
  ctx: AudioContext | null; on: boolean; master: GainNode | null; amb: GainNode | null; water: GainNode | null;
  nb: AudioBuffer | null; lastStep: number; next: { chat: number; beep: number } | null; rk: boolean;
} = { ctx: null, on: false, master: null, amb: null, water: null, nb: null, lastStep: 0, next: null, rk: false };

function ac(): AudioContext | null {
  if (!AU.ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    try { AU.ctx = new C(); } catch { return null; }
    AU.master = AU.ctx.createGain(); AU.master.gain.value = .9; AU.master.connect(AU.ctx.destination);
    const n = AU.ctx.sampleRate * 2, b = AU.ctx.createBuffer(1, n, AU.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AU.nb = b;
  }
  if (AU.ctx.state === 'suspended' && !ui.simpleOn) AU.ctx.resume();
  return AU.ctx;
}
function noiseSrc(loop?: boolean): AudioBufferSourceNode { const s = AU.ctx!.createBufferSource(); s.buffer = AU.nb; s.loop = !!loop; return s; }
function env(g: GainNode, t0: number, a: number, peak: number, d: number): void {
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + d);
}

export function sfx(kind: SfxKind, vol = 1, pan = 0): void {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime, out = c.createGain(); out.gain.value = vol;
  if (c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, pan)); out.connect(pn).connect(AU.master!); } else out.connect(AU.master!);
  if (kind === 'boom') {
    const n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t0); f.frequency.exponentialRampToValueAtTime(60, t0 + 1.2); n.connect(f).connect(g).connect(out); env(g, t0, .01, .9, 1.3); n.start(t0); n.stop(t0 + 1.5);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(90, t0); o.frequency.exponentialRampToValueAtTime(28, t0 + .8); o.connect(og).connect(out); env(og, t0, .005, .7, .9); o.start(t0); o.stop(t0 + 1);
  } else if (kind === 'whoosh') {
    const n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(3200, t0 + 1.1); n.connect(f).connect(g).connect(out); env(g, t0, .4, .35, .8); n.start(t0); n.stop(t0 + 1.4);
  } else if (kind === 'pop') {
    const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(500 + Math.random() * 700, t0); o.frequency.exponentialRampToValueAtTime(120, t0 + .12); o.connect(g).connect(out); env(g, t0, .003, .35, .13); o.start(t0); o.stop(t0 + .2);
    const n = noiseSrc(), f = c.createBiquadFilter(), ng = c.createGain(); f.type = 'highpass'; f.frequency.value = 2500; n.connect(f).connect(ng).connect(out); env(ng, t0, .002, .25, .06); n.start(t0); n.stop(t0 + .1);
  } else if (kind === 'crackle') {
    for (let i = 0; i < 14; i++) { const tt = t0 + i * .04 + Math.random() * .03, n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'highpass'; f.frequency.value = 3000 + Math.random() * 3000; n.connect(f).connect(g).connect(out); env(g, tt, .001, .18 * Math.random() + .05, .03); n.start(tt); n.stop(tt + .06); }
  } else if (kind === 'shutter') {
    [0, .07].forEach(dt => { const n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 2200; n.connect(f).connect(g).connect(out); env(g, t0 + dt, .001, .25, .04); n.start(t0 + dt); n.stop(t0 + dt + .08); });
  } else if (kind === 'laser') {
    const o = c.createOscillator(), g = c.createGain(), f0 = 900 + Math.random() * 1600; o.type = Math.random() < .5 ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * .12, t0 + .18 + Math.random() * .15); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4000; o.connect(lp).connect(g).connect(out); env(g, t0, .004, .22, .3); o.start(t0); o.stop(t0 + .4);
  } else if (kind === 'rocket') {
    const d = 1.6 + Math.random() * 1.2, n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(150, t0); f.frequency.exponentialRampToValueAtTime(1400, t0 + d); n.connect(f).connect(g).connect(out); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.55, t0 + .3); g.gain.linearRampToValueAtTime(.35, t0 + d * .8); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .3); n.start(t0, Math.random()); n.stop(t0 + d + .4);
    const r = c.createOscillator(), rg = c.createGain(); r.frequency.value = 38; r.connect(rg).connect(out); env(rg, t0, .2, .25, d); r.start(t0); r.stop(t0 + d + .3);
  } else if (kind === 'chat' || kind === 'chat2') {
    const hi = kind === 'chat', n = 3 + Math.floor(Math.random() * 5); let tt = t0;
    for (let i = 0; i < n; i++) {
      const dur = .06 + Math.random() * .11, o = c.createOscillator(), bp = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = 'triangle'; const f = (hi ? 380 : 210) * (1 + Math.random() * .6); o.frequency.setValueAtTime(f, tt); o.frequency.linearRampToValueAtTime(f * (Math.random() < .5 ? 1.35 : .7), tt + dur);
      lfo.frequency.value = 8 + Math.random() * 6; lg.gain.value = f * .06; lfo.connect(lg).connect(o.frequency); bp.type = 'bandpass'; bp.frequency.value = (hi ? 1700 : 1100) + Math.random() * 500; bp.Q.value = 3;
      o.connect(bp).connect(g).connect(out); env(g, tt, .012, .5, dur); o.start(tt); lfo.start(tt); o.stop(tt + dur + .05); lfo.stop(tt + dur + .05); tt += dur + .03 + Math.random() * .1;
    }
  } else if (kind === 'zap') {
    const n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(), tr = c.createOscillator(), tg = c.createGain(); f.type = 'highpass'; f.frequency.value = 1800; tr.frequency.value = 38 + Math.random() * 30; tg.gain.value = .5; tr.connect(tg).connect(g.gain);
    n.connect(f).connect(g).connect(out); g.gain.setValueAtTime(.5, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .35); n.start(t0, Math.random()); tr.start(t0); n.stop(t0 + .4); tr.stop(t0 + .4);
  } else if (kind === 'warp') {
    const o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(), f0 = 200 + Math.random() * 200; o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * 7, t0 + .45);
    m.frequency.value = 60 + Math.random() * 80; mg.gain.value = f0 * .8; m.connect(mg).connect(o.frequency); o.connect(g).connect(out); env(g, t0, .02, .2, .5); o.start(t0); m.start(t0); o.stop(t0 + .6); m.stop(t0 + .6);
  } else if (kind === 'clank') {
    const b = 300 + Math.random() * 400; [1, 2.76, 5.4, 8.9].forEach((r, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = b * r; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = b * r; f.Q.value = 8; o.connect(f).connect(g).connect(out); env(g, t0, .002, .25 / (i + 1), .5 - i * .08); o.start(t0); o.stop(t0 + .6); });
  } else if (kind === 'beep') {
    [0, .16, .3].slice(0, 2 + Math.floor(Math.random() * 2)).forEach((dt, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = (1100 + Math.random() * 900) * (i % 2 ? 1.25 : 1); o.connect(g).connect(out); env(g, t0 + dt, .01, .08, .12); o.start(t0 + dt); o.stop(t0 + dt + .2); });
  } else if (kind === 'step') {
    const n = noiseSrc(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 450; n.connect(f).connect(g).connect(out); env(g, t0, .004, .12, .09); n.start(t0, Math.random()); n.stop(t0 + .15);
  }
}

function startAmbient(): void {
  const c = ac(); if (!c || AU.amb) return;
  const g = c.createGain(); g.gain.value = 0; g.connect(AU.master!);
  // souffle de salle
  const n = noiseSrc(true), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; const ng = c.createGain(); ng.gain.value = .09; n.connect(f).connect(ng).connect(g); n.start();
  [55, 82.5].forEach((fr, i) => { const o = c.createOscillator(), og = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.frequency.value = fr; og.gain.value = .012; l.frequency.value = .15 + i * .07; lg.gain.value = .008; l.connect(lg).connect(og.gain); o.connect(og).connect(g); o.start(); l.start(); });
  // eau de la fontaine (volume réglé selon la distance)
  const wn = noiseSrc(true), wf = c.createBiquadFilter(), wg = c.createGain(); wf.type = 'bandpass'; wf.frequency.value = 1800; wf.Q.value = .6; wg.gain.value = 0; wn.connect(wf).connect(wg).connect(g); wn.start(c.currentTime, .7);
  AU.amb = g; AU.water = wg; g.gain.linearRampToValueAtTime(1, c.currentTime + 1.5);
}

let sndBtn: HTMLElement;
function setSound(on: boolean): void {
  AU.on = on;
  if (on) { startAmbient(); if (AU.amb) AU.amb.gain.linearRampToValueAtTime(1, AU.ctx!.currentTime + .8); }
  else if (AU.amb) AU.amb.gain.linearRampToValueAtTime(0, AU.ctx!.currentTime + .5);
  sndBtn.classList.toggle('on', on); sndBtn.setAttribute('aria-pressed', String(on));
  sndBtn.setAttribute('aria-label', on ? 'Couper le son d’ambiance' : 'Activer le son d’ambiance');
  emit('sound', { on });
}

/** branché par la scène une fois chargée (comme le prototype) */
export function initSound(): void {
  onSimple(on => { if (!AU.ctx) return; if (on) AU.ctx.suspend(); else if (AU.on) AU.ctx.resume(); });
  sndBtn = document.getElementById('snd')!;
  sndBtn.onclick = () => setSound(!AU.on);
}
