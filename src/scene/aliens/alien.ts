// Fabrique d'alien (jamais d'humains) + casque d'ouvrier (prototype l. 565–581).
import * as T from 'three';
import { w } from '../world';

export interface AlienParts { b: T.Group; head: T.Group; tips: T.Sprite[]; shadow: T.Mesh; arms: T.Group[]; sleep?: any }

export function alien(tint: T.ColorRepresentation): T.Group {
  const { gold, glowT } = w;
  const g = new T.Group(), skin = new T.MeshStandardMaterial({ color: tint, roughness: .5, metalness: .15 });
  const shadow = new T.Mesh(new T.CircleGeometry(.32, 32), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .45, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .012; g.add(shadow);
  const b = new T.Group(); g.add(b);
  const body = new T.Mesh(new T.SphereGeometry(.26, 24, 16), skin); body.scale.set(1, 1.75, .85); body.position.y = .72; b.add(body);
  const ring = new T.Mesh(new T.TorusGeometry(.2, .018, 8, 40), gold); ring.rotation.x = Math.PI / 2; ring.position.y = .95; b.add(ring);
  const arms: T.Group[] = []; [-1, 1].forEach(s => { const piv = new T.Group(); piv.position.set(s * .25, .95, 0); b.add(piv); const arm = new T.Mesh(new T.CylinderGeometry(.03, .02, .5, 8), skin); arm.position.y = -.24; piv.add(arm); piv.rotation.z = s * .25; arms.push(piv); });
  const head = new T.Group(); head.position.y = 1.32; b.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(.28, 32, 20), skin); skull.scale.set(1.2, .95, 1); head.add(skull);
  const eyeM = new T.MeshStandardMaterial({ color: 0x050505, roughness: .08, metalness: .4 });
  [-1, 1].forEach(s => {
    const e = new T.Mesh(new T.SphereGeometry(.085, 20, 12), eyeM); e.scale.set(1.5, .8, .5); e.position.set(s * .13, 0, .24); e.rotation.z = s * .45; head.add(e);
    const p = new T.Mesh(new T.SphereGeometry(.018, 8, 8), new T.MeshBasicMaterial({ color: 0xffe3a0 })); p.position.set(s * .12, .02, .285); head.add(p);
  });
  const tips: T.Sprite[] = []; [-1, 1].forEach(s => {
    const a = new T.Mesh(new T.CylinderGeometry(.01, .012, .32, 6), skin); a.position.set(s * .12, .3, 0); a.rotation.z = -s * .35; head.add(a);
    const tip = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xffd88a, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); tip.position.set(s * .18, .46, 0); tip.scale.setScalar(.14); head.add(tip); tips.push(tip);
  });
  g.userData = { b, head, tips, shadow, arms } satisfies AlienParts;
  return g;
}

/** les parties animables d'un alien */
export const parts = (a: T.Object3D) => a.userData as AlienParts;

export function hat(a: T.Group): void {
  const h = parts(a).head; const m = new T.MeshStandardMaterial({ color: 0xc9961f, roughness: .4, metalness: .3 });
  const dome = new T.Mesh(new T.SphereGeometry(.31, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.position.y = .1; dome.scale.set(1.18, .95, 1.05); h.add(dome);
  const brim = new T.Mesh(new T.CylinderGeometry(.4, .4, .025, 28), m); brim.position.set(0, .11, .05); h.add(brim);
  h.children.forEach(c => { if ((c as T.Sprite).isSprite) c.visible = false; });
}
