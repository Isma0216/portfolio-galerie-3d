// Scène 3D : construite par étapes derrière le rideau, avec la barre de progression (prototype l. 344–935).
// L'ordre de construction est celui du prototype (même tirage aléatoire, même rendu).
import * as T from 'three';
import { coarse, reduce, QUALITY } from '../config';
import { ui } from '../core/state';
import { setProgress, setReady, noGL } from '../ui/curtain';
import { initSound } from '../audio/engine';
import { w, elapsed, tick } from './world';
import { useLegacyLighting } from './legacy-lighting';
import { makeGlow } from './textures';
import { buildCorridor } from './corridor';
import { buildSky } from './sky';
import { buildPaintings } from './paintings';
import { buildLamps } from './lamps';
import { buildConstruction } from './construction';
import { buildRefs } from './refs-wall';
import { buildPlants, buildDust } from './plants';
import { buildWorkers, buildVisitors, updNpc, updWorkers } from './aliens/visitors';
import { buildTrophies } from './trophies';
import { buildCostumed, updSpecial } from './aliens/costumed';
import { buildBench } from './bench';
import { buildFountain } from './fountain';
import { buildPhotographer } from './aliens/photographer';
import { buildEggs } from './effects/eggs';
import { buildTalkers } from './aliens/talk';
import { makeFx } from './effects/fx';
import { initNav, aim, moveCamera } from '../nav/navigation';
import { perfFrame, PERF } from './perf';
import { loadManifest, loadModels } from './assets';
import { mergeStatic, LightPool, AdaptiveDpr } from './optimize';

export async function init(): Promise<void> {
  useLegacyLighting();
  let renderer: T.WebGLRenderer;
  try { renderer = new T.WebGLRenderer({ canvas: document.getElementById('scene') as HTMLCanvasElement, antialias: !coarse, powerPreference: 'high-performance' }); }
  catch { noGL(); return; }
  w.renderer = renderer;
  renderer.setPixelRatio(QUALITY.maxDpr);
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  const scene = w.scene = new T.Scene(); scene.background = new T.Color(0x0b0a08); scene.fog = new T.Fog(0x0b0a08, 11, 32);
  const cam = w.cam = new T.PerspectiveCamera(55, 1, .1, 200);
  // reflets : petit environnement doré généré à la volée
  const pm = new T.PMREMGenerator(renderer), es = new T.Scene();
  ([[0, 7, 0, 8, 3, 0xfff1d6], [-7, 3, 2, 3, 6, 0xffc76a], [7, 3, -2, 3, 6, 0x806030]] as const).forEach(([x, y, z, wd, h, c]) => { const m = new T.Mesh(new T.PlaneGeometry(wd, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
  scene.environment = pm.fromScene(es, .04).texture;
  scene.add(new T.AmbientLight(0xfff0d8, .18));
  w.gold = new T.MeshStandardMaterial({ color: 0xd4af5a, metalness: 1, roughness: .3 });
  w.glowT = makeGlow();
  await tick(); setProgress(.45);

  buildCorridor();
  await tick(); setProgress(.55);

  const sky = buildSky();
  await tick(); setProgress(.68);

  buildPaintings();
  buildLamps();
  buildConstruction();
  buildRefs();
  const plants = buildPlants();
  const updDust = buildDust();
  await tick(); setProgress(.82);

  buildWorkers();
  buildVisitors();
  buildTrophies();
  buildCostumed();
  initSound();
  const bench = buildBench();
  const { updJets } = buildFountain();
  buildPhotographer();
  buildEggs(sky, bench);
  buildTalkers();
  const fxUpdate = makeFx(sky, bench, updJets);
  initNav();

  await tick(); setProgress(.92);
  // ?export : télécharge la scène de référence pour Blender (avant toute fusion)
  if (new URLSearchParams(location.search).has('export')) await (await import('./export-reference')).exportReference(scene);
  // étape 4 : modèles Blender (s'il y en a), sinon les objets du code restent
  const manifest = await loadManifest();
  const replaced = manifest ? await loadModels(renderer, scene, manifest, p => setProgress(.92 + p * .04)) : [];
  if (replaced.length) console.info('[modèles] remplacés :', replaced.join(', '));
  // étape 3 : fusion des objets fixes + réserve de lumières
  const merged = QUALITY.optimize ? mergeStatic(scene) : { before: 0, after: 0 };
  const pool = new LightPool(scene, QUALITY.pointLights, QUALITY.spotLights, !!manifest?.bakedLights && replaced.length > 0);
  const dprCtl = new AdaptiveDpr(renderer, QUALITY.maxDpr, QUALITY.minDpr);
  if (PERF) console.info('[perf] objets fixes', merged.before, '→', merged.after, '· lumières', pool.counts);
  pool.update(cam, 1);
  await tick(); await renderer.compileAsync(scene, cam); await tick(); setProgress(.97);

  let lt = 0;
  function loop(): void {
    requestAnimationFrame(loop);
    const t = elapsed(), dt = Math.min(.05, t - lt); lt = t; w.t = t; w.dt = dt; w.fr++;
    const fr = w.fr;
    aim(); moveCamera(); pool.update(cam, dt);
    // spots des tableaux : plus forts près du visiteur, au survol et quand la fiche est ouverte ; tableaux redessinés en alternance
    const picEvery = coarse ? 4 : 2;
    w.spots.forEach((s, i) => {
      const d = Math.abs(w.camPos.z - w.Fz[i].z); const near = ui.entered ? T.MathUtils.clamp(1 - (d - 3) / 12, .1, 1) : 0;
      s.intensity = T.MathUtils.lerp(s.intensity, (i === ui.hover || (ui.open && i === ui.cur)) ? 14 : 7 * near, .06);
      if (!reduce && ui.entered && d < 14 && fr % picEvery === i % picEvery) w.drawPic(i, t);
    });
    w.XF.forEach((f, i) => { f.glow.material.opacity = reduce ? .3 : .2 + .22 * (.5 + .5 * Math.sin(t * 2.4 + i * 1.3)); });
    if (!reduce) plants.forEach(p => { p.top.rotation.z = Math.sin(t * .7 + p.ph) * .03; p.top.rotation.x = Math.sin(t * .5 + p.ph * 1.3) * .025; });
    // appliques : léger scintillement
    w.sconces.forEach((s, i) => { const f = reduce ? 1 : .9 + .06 * Math.sin(t * 7 + i * 2.1) + .04 * Math.sin(t * 13.3 + i); s.glow.material.opacity = f; s.glow.scale.setScalar(.85 + .2 * f); s.wash.material.opacity = .5 * f; if (w.lampLights[i]) w.lampLights[i].intensity = 1.6 * f; });
    if (!reduce && ui.entered) updWorkers(t);
    if (!reduce && ui.entered) {
      w.npcs.forEach(n => updNpc(n, dt, t)); updSpecial(t);
      sky.update(t);
      updDust();
    }
    // rien n'est rendu derrière le rideau ni en mode simple
    if (ui.entered && !ui.simpleOn) { fxUpdate(t, dt); renderer.render(scene, cam); const now = performance.now(); if (QUALITY.optimize) dprCtl.frame(dt * 1000, now); perfFrame(now); }
  }
  renderer.render(scene, cam); await tick();
  loop();
  await tick(); setReady();
}
