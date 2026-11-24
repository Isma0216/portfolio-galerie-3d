// Appliques murales (abat-jour, ampoule, halo sur le mur) et lampes de tableau en laiton (prototype l. 490–508).
import * as T from 'three';
import { W, Z0, coarse } from '../config';
import { w } from './world';
import { tex } from './textures';
import { NF } from './paintings';
import { part } from './parts';


/** positions des appliques : [côté, distance depuis l'entrée] */
export const SCONCES: [number, number][] = [[-1, 13], [1, 13], [-1, 19.2], [1, 19.2], [-1, 25.5], [1, 25.5], [-1, 31.7], [1, 31.7], [-1, 38], [1, 38]];

export function buildLamps(): void {
  const { scene, gold, glowT } = w;
  w.sconces = []; w.lampLights = [];
  const washT = tex((g, wd, h) => {
    const up = g.createRadialGradient(wd / 2, h * .5, 0, wd / 2, h * .5, h * .5); up.addColorStop(0, 'rgba(255,205,130,.95)'); up.addColorStop(.35, 'rgba(255,190,110,.35)'); up.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = up; g.beginPath(); g.moveTo(wd / 2 - 30, h * .5); g.lineTo(wd * .05, 0); g.lineTo(wd * .95, 0); g.lineTo(wd / 2 + 30, h * .5); g.lineTo(wd * .85, h); g.lineTo(wd * .15, h); g.closePath(); g.fill();
  }, 256, 512);
  const shadeM = new T.MeshStandardMaterial({ color: 0xf0dcae, emissive: 0xffc070, emissiveIntensity: 1.1, roughness: .9, side: T.DoubleSide });
  SCONCES.forEach(([s, d]) => {
    const z = Z0 - d, x = s * (W / 2 - .02), y = 2.85;
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = -s * Math.PI / 2; scene.add(g);
    const plate = new T.Mesh(new T.BoxGeometry(.14, .3, .03), gold); plate.position.z = .015; g.add(plate);
    const arm = new T.Mesh(new T.CylinderGeometry(.018, .018, .28, 8), gold); arm.rotation.x = Math.PI / 2; arm.position.set(0, 0, .15); g.add(arm);
    const shade = new T.Mesh(new T.CylinderGeometry(.12, .19, .26, 24, 1, true), shadeM); shade.position.set(0, .05, .3); g.add(shade); part('appliques', plate, arm, shade);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xffd08a, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); glow.position.set(0, .05, .3); glow.scale.setScalar(.9); g.add(glow);
    const wash = new T.Mesh(new T.PlaneGeometry(1.5, 2.6), new T.MeshBasicMaterial({ map: washT, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false })); wash.position.set(0, .05, .02); g.add(wash);
    // vraies lumières seulement sur ordinateur
    if (!coarse) { const pl = new T.PointLight(0xffc880, 1.6, 6, 2); pl.userData.baked = true; pl.position.set(x - s * .4, y, z); scene.add(pl); w.lampLights.push(pl); }
    w.sconces.push({ glow, wash, base: 1 });
  });
  // lampes de tableau en laiton au-dessus de chaque œuvre
  const bulbM = new T.MeshBasicMaterial({ color: 0xfff0c8 });
  w.Fz.slice(0, NF).forEach(f => {
    const g = new T.Group(); g.position.set(f.x, 2.95, f.z); g.rotation.y = -f.s * Math.PI / 2; scene.add(g);
    const st = new T.Mesh(new T.CylinderGeometry(.015, .015, .25, 8), gold); st.rotation.x = Math.PI / 2.6; st.position.set(0, 0, .1); g.add(st);
    const hood = new T.Mesh(new T.CylinderGeometry(.06, .06, 1.1, 16, 1, false, 0, Math.PI), gold); hood.rotation.z = Math.PI / 2; hood.rotation.x = Math.PI * .15; hood.position.set(0, .05, .24); g.add(hood);
    const bulb = new T.Mesh(new T.BoxGeometry(1, .02, .03), bulbM); bulb.position.set(0, 0, .26); g.add(bulb); part('lampes-tableaux', g);
  });
}
