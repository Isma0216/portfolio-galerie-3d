/* ===== Navigation ===== (prototype l. 844–891)
   PC : molette vers le haut = avancer ; la souris fait tourner la tête (±70°, pas de demi-tour) avec un retard doux ;
        ralenti + léger zoom + vignette près des œuvres ; la caméra regarde seule les œuvres en passant.
   Téléphone : glisser ↕ = avancer (avec élan), glisser ↔ = regarder (sans retard) ; barre ‹ « N° xx · Nom — Voir » › + Plan. */
import * as T from 'three';
import { L, Z0, reduce } from '../config';
import { D } from '../data/fiches';
import { ui } from '../core/state';
import { closeP, userShow, onBeforeClose } from '../ui/panel';
import { stopTour } from '../ui/tour';
import { onEnter } from '../ui/curtain';
import { w } from '../scene/world';
import { FZ } from '../scene/fountain';
import { pick } from './pick';
import { egg } from '../scene/effects/eggs';

/** test : ?pose=Z fige la caméra à la distance Z de l'entrée (comparaisons d'images) */
const POSE = new URLSearchParams(location.search).get('pose');
const YMAX = 1.25, UPV = new T.Vector3(0, 1, 0);
const zMax = Z0 - 1.5, zOut = Z0 + 5.5;
export const nav = {
  yaw: 0, yawWant: 0, focusW: 0, baseFov: 55, zMin: Z0 - L + 4.5, walkZ: zOut, walkWant: zOut, mx: 0, my: 0,
  camTgt: new T.Vector3(0, 2, Z0), wantPos: new T.Vector3(0, 1.9, zOut), wantTgt: new T.Vector3(0, 2, Z0),
};
let lastLook = 0, near = -1, mom = 0, dragging = false, gmode: 'walk' | 'look' = 'walk';
const vtmp = new T.Vector3();

/** œuvre la plus proche devant le visiteur (-1 = aucune) */
function nearest(): number {
  if (nav.walkZ <= nav.zMin + 1) return w.Fz.length - 1;
  let b = -1, bd = 99; w.Fz.forEach((f, i) => { const dz = nav.walkZ - f.z; if (dz > -1 && dz < 8 && dz < bd) { bd = dz; b = i; } }); return b;
}
function goTo(i: number): void {
  stopTour(); if (ui.open) closeP(); i = Math.max(0, Math.min(w.Fz.length - 1, i)); mom = 0;
  nav.walkWant = w.Fz[i].end ? nav.zMin : Math.min(zMax, w.Fz[i].z + 3.2);
}
function step(dz: number): void {
  if (!ui.entered) return; stopTour(); if (ui.open) closeP(); nav.walkWant = Math.min(zMax, Math.max(nav.zMin, nav.walkWant - dz));
}

/** calcule où la caméra veut aller (appelé à chaque image) */
export function aim(): void {
  const { wantPos, wantTgt } = nav, mob = ui.mob, Fz = w.Fz, XF = w.XF;
  if (ui.open) {
    const f = ui.cur < Fz.length ? Fz[ui.cur] : XF[ui.cur - Fz.length];
    if ((f as { end?: boolean }).end) { wantPos.set(0, 1.9, f.z + (mob ? 9 : 4.8)); wantTgt.set(0, 2.4, f.z); if (!mob) wantTgt.x += 1.1; else wantTgt.y -= .9; return; }
    const n = new T.Vector3(-f.s, 0, 0); wantPos.set(f.x, 1.85, f.z).addScaledVector(n, mob ? 3.2 : 2.7); wantTgt.set(f.x, 1.85, f.z); if (!mob) wantTgt.z += f.s * .9; else wantTgt.y -= .75; return;
  }
  if (!dragging && Math.abs(mom) > .002) { nav.walkWant = Math.min(zMax, Math.max(nav.zMin, nav.walkWant - mom * (1 - .5 * nav.focusW))); mom *= .92; }
  if (POSE !== null) nav.walkZ = nav.walkWant = Z0 - +POSE;
  const prev = nav.walkZ; nav.walkZ += (nav.walkWant - nav.walkZ) * (reduce ? 1 : (mob ? .06 * (1 - .4 * nav.focusW) : .045 * (1 - .45 * nav.focusW))); w.bob += Math.abs(nav.walkZ - prev) * 3.2;
  // on contourne la fontaine
  const fd = (nav.walkZ - FZ) / 4.2, foff = Math.abs(fd) < 1 ? 1.4 * (1 - fd * fd) * (1 - fd * fd) : 0;
  wantPos.set(foff, 1.72 + (reduce ? 0 : Math.sin(w.bob) * .025), nav.walkZ);
  wantTgt.set(foff * .5, 1.6, nav.walkZ - 6);
  // regard automatique vers l'œuvre (ou le trophée) la plus proche
  let best = 0, bf: { x: number; z: number } | null = null;
  Fz.forEach(f => { if (f.end) return; const dz = nav.walkZ - f.z; const wt = Math.max(0, 1 - Math.abs(dz - 3.2) / 3.4); if (wt > best) { best = wt; bf = f; } });
  XF.forEach(f => { const dz = nav.walkZ - f.z; const wt = Math.max(0, 1 - Math.abs(dz - 3) / 3.2) * .62; if (wt > best) { best = wt; bf = f; } });
  if (bf) { const b = bf as { x: number; z: number }; const e = best * best * (3 - 2 * best) * .72 * Math.min(1, Math.max(0, (nav.walkZ - nav.zMin) / 3)) * Math.max(0, 1 - Math.abs(nav.yaw) / .25); wantTgt.lerp(vtmp.set(b.x, 1.85, b.z), e); }
  nav.focusW += (best - nav.focusW) * (POSE !== null ? 1 : .05);
  if (mob && !dragging && performance.now() - lastLook > 2500 && Math.abs(nav.walkWant - nav.walkZ) > .05) nav.yawWant *= .985;
  if (mob) { nav.yaw += (nav.yawWant - nav.yaw) * .55; }
  else { nav.yaw += (nav.yawWant - nav.yaw) * .022; const v = wantTgt.clone().sub(wantPos); v.applyAxisAngle(UPV, nav.yaw); wantTgt.copy(wantPos).add(v); }
  if (!mob) { wantTgt.x += nav.mx * .35; wantTgt.y -= nav.my * .3; }
  const n = nearest(); if (n !== near) { near = n; mlab.textContent = n < 0 ? 'Commencer la visite' : `${D[n].num} · ${D[n].name} — Voir`; }
}

const mlab = document.getElementById('mlab')!, hint = document.getElementById('hint')!;

function resize(): void {
  const wd = innerWidth, h = innerHeight, cam = w.cam;
  w.renderer.setSize(wd, h, false); cam.aspect = wd / h; nav.baseFov = cam.aspect < 1 ? 68 : 55; cam.fov = nav.baseFov; cam.updateProjectionMatrix();
  ui.mob = wd < 700 || cam.aspect < .9; document.body.classList.toggle('mob', ui.mob); nav.zMin = Z0 - L + (ui.mob ? 9 : 5);
  hint.textContent = ui.mob ? 'Glissez ↕ pour avancer · ↔ pour regarder ✦' : 'Molette pour avancer · bougez la souris pour regarder ✦';
}

export function initNav(): void {
  w.camPos = new T.Vector3(0, 1.9, zOut);
  document.getElementById('mprev')!.onclick = () => { const n = nearest(); goTo(n < 0 ? 0 : n - 1); };
  document.getElementById('mnext')!.onclick = () => { const n = nearest(); goTo(n < 0 ? 0 : n + 1); };
  mlab.onclick = () => { const n = nearest(); if (n < 0) goTo(0); else userShow(n); };
  onEnter(() => { setTimeout(() => { nav.walkWant = zMax; }, reduce ? 0 : 700); });
  addEventListener('resize', resize); resize();
  addEventListener('wheel', e => { if (!ui.entered || (e.target as Element).closest('aside,nav')) return; step(-e.deltaY * .0042 * (1 - .55 * nav.focusW)); }, { passive: true });
  // à la fermeture d'une fiche, on se replace devant l'œuvre
  onBeforeClose(() => { const f = ui.cur < w.Fz.length ? w.Fz[ui.cur] : w.XF[ui.cur - w.Fz.length]; nav.walkWant = nav.walkZ = (f as { end?: boolean }).end ? nav.zMin : Math.min(zMax, f.z + 4.2); });
  addEventListener('keydown', e => { if (!ui.entered) return; if (e.key === 'ArrowUp') step(2); if (e.key === 'ArrowDown') step(-2); });

  document.addEventListener('mouseleave', () => { nav.yawWant = 0; nav.mx = nav.my = 0; });
  const cv = w.renderer.domElement; cv.style.touchAction = 'none'; let sx = 0, sy = 0, lx = 0, ly = 0, moved = false;
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      nav.mx = e.clientX / innerWidth * 2 - 1; nav.my = e.clientY / innerHeight * 2 - 1;
      { const a = Math.abs(nav.mx), dz = .12; nav.yawWant = a < dz ? 0 : -Math.sign(nav.mx) * Math.pow((a - dz) / (1 - dz), 1.25) * YMAX; }
      ui.hover = pick(e.clientX, e.clientY); cv.style.cursor = ui.hover >= 0 ? 'pointer' : 'default'; return;
    }
    if (!dragging) return; const ddx = e.clientX - lx, ddy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { moved = true; gmode = Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy) ? 'look' : 'walk'; }
    if (!moved || !ui.entered) return; stopTour(); if (ui.open) closeP();
    if (gmode === 'look') { nav.yawWant = Math.max(-YMAX, Math.min(YMAX, nav.yawWant + ddx * .0048)); lastLook = performance.now(); }
    else { const v = ddy * .022 * (1 - .5 * nav.focusW); nav.walkWant = Math.min(zMax, Math.max(nav.zMin, nav.walkWant - v)); mom = mom * .5 + v * .5; }
  });
  cv.addEventListener('pointerdown', e => { sx = lx = e.clientX; sy = ly = e.clientY; moved = false; if (e.pointerType !== 'mouse') { dragging = true; mom = 0; } });
  const endDrag = (e: PointerEvent) => { const was = moved; dragging = false; if (was || !ui.entered) return; if (egg(e.clientX, e.clientY)) return; const i = pick(e.clientX, e.clientY); if (i >= 0) userShow(i); else if (ui.open) { stopTour(); closeP(); } };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', () => { dragging = false; });
}

/** déplace la caméra vers sa cible (boucle, prototype l. 897–898) */
export function moveCamera(): void {
  const cam = w.cam, mob = ui.mob;
  if (!reduce && !ui.open) { const fw = nav.baseFov - 6 * nav.focusW; if (Math.abs(cam.fov - fw) > .05) { cam.fov += (fw - cam.fov) * .06; cam.updateProjectionMatrix(); } }
  vig.style.opacity = (ui.entered && !ui.open ? nav.focusW * .55 : 0).toFixed(2);
  const k = reduce || POSE !== null ? 1 : (mob && !ui.open ? .1 : .045), kt = reduce || POSE !== null ? 1 : (mob && !ui.open ? .16 : .045);
  w.camPos.lerp(nav.wantPos, k); nav.camTgt.lerp(nav.wantTgt, kt); cam.position.copy(w.camPos); cam.lookAt(nav.camTgt);
  if (mob && !ui.open && nav.yaw) cam.rotateOnWorldAxis(UPV, nav.yaw);
}
const vig = document.getElementById('vig')!;
