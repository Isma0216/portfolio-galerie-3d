// Visiteurs costumés : armure + détecteur de puissance (9 001), basketteur maillot violet et or n° 24 (prototype l. 631–655).
import * as T from 'three';
import { Z0 } from '../../config';
import { w } from '../world';
import { canv, tex } from '../textures';
import { alien, parts } from './alien';

function powerSprite(): T.Sprite { const o = canv(256, 64); const sp = new T.Sprite(new T.SpriteMaterial({ map: o.t, transparent: true, depthWrite: false })); sp.scale.set(.6, .15, 1); sp.userData.o = o; return sp; }
function drawPower(sp: T.Sprite, v: string): void {
  const o = sp.userData.o, g = o.g as CanvasRenderingContext2D; g.clearRect(0, 0, 256, 64); g.fillStyle = 'rgba(20,60,30,.55)'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#7dff9a'; g.lineWidth = 3; g.strokeRect(2, 2, 252, 60);
  g.fillStyle = '#9dffb0'; g.font = '600 30px monospace'; g.textAlign = 'center'; g.fillText(v, 128, 42); o.t.needsUpdate = true;
}

export function buildCostumed(): void {
  const { scene } = w;
  w.special = [];
  {
    const a = alien(0x2e3550); const b = parts(a).b, h = parts(a).head;
    const ivory2 = new T.MeshStandardMaterial({ color: 0xe9e2d0, roughness: .35, metalness: .2 }), pad = new T.MeshStandardMaterial({ color: 0xc9a24e, roughness: .35, metalness: .5 });
    const chest = new T.Mesh(new T.SphereGeometry(.275, 24, 16, 0, Math.PI * 2, 0, Math.PI * .62), ivory2); chest.scale.set(1.06, 1.1, .95); chest.position.y = .86; b.add(chest);
    const belt = new T.Mesh(new T.TorusGeometry(.25, .03, 8, 32), pad); belt.rotation.x = Math.PI / 2; belt.position.y = .62; b.add(belt);
    [-1, 1].forEach(sd => { const sh = new T.Mesh(new T.SphereGeometry(.14, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), pad); sh.scale.set(1.3, .6, 1.1); sh.position.set(sd * .25, 1.08, 0); sh.rotation.z = -sd * .5; b.add(sh); });
    const ear = new T.Mesh(new T.BoxGeometry(.05, .12, .08), new T.MeshStandardMaterial({ color: 0x222, metalness: .6 })); ear.position.set(-.33, 0, .05); h.add(ear);
    const arm2 = new T.Mesh(new T.BoxGeometry(.03, .03, .2), new T.MeshStandardMaterial({ color: 0x222 })); arm2.position.set(-.31, .05, .15); h.add(arm2);
    const lens = new T.Mesh(new T.PlaneGeometry(.17, .12), new T.MeshBasicMaterial({ color: 0x3dff7a, transparent: true, opacity: .45, side: T.DoubleSide })); lens.position.set(-.15, .03, .31); lens.rotation.y = .25; h.add(lens);
    const pw = powerSprite(); pw.position.set(-.32, .42, .2); h.add(pw); drawPower(pw, 'PUISSANCE');
    scene.add(a); a.position.set(1, 0, Z0 - 24);
    const n = { g: a, target: null, wait: 1, speed: .55, phase: 1.3, look: 2 }; w.npcs.push(n); w.special.push({ kind: 'power', n, pw, next: 0, v: 0 });
  }
  {
    const a = alien(0x3f5f58); const b = parts(a).b;
    const jt = tex((g, wd, h) => {
      g.fillStyle = '#552583'; g.fillRect(0, 0, wd, h); g.fillStyle = '#fdb927'; g.fillRect(0, 0, wd, 14); g.fillRect(0, h - 14, wd, 14); [wd * .25, wd * .75].forEach(x => { g.fillRect(x - 150, 0, 30, 40); g.fillRect(x + 120, 0, 30, 40); });
      g.font = 'bold 120px Arial'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#ffffff';
      [wd * .25, wd * .75].forEach(x => { g.strokeText('24', x, h / 2 + 44); g.fillText('24', x, h / 2 + 44); });
    }, 1024, 256);
    const jersey = new T.Mesh(new T.SphereGeometry(.26, 32, 16, 0, Math.PI * 2, Math.PI * .2, Math.PI * .42), new T.MeshStandardMaterial({ map: jt, roughness: .7, side: T.DoubleSide })); jersey.scale.set(1.07, 1.77, .93); jersey.position.y = .72; b.add(jersey);
    const shorts = new T.Mesh(new T.SphereGeometry(.26, 32, 8, 0, Math.PI * 2, Math.PI * .62, Math.PI * .16), new T.MeshStandardMaterial({ color: 0xfdb927, roughness: .7, side: T.DoubleSide })); shorts.scale.set(1.08, 1.77, .94); shorts.position.y = .72; b.add(shorts);
    const bt = tex((g, wd, h) => { g.fillStyle = '#d4682a'; g.fillRect(0, 0, wd, h); g.strokeStyle = '#1a1006'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(wd, h / 2); [wd * .25, wd * .75].forEach(x => { g.moveTo(x, 0); g.lineTo(x, h); }); g.stroke(); g.beginPath(); g.ellipse(wd / 2, h / 2, wd * .18, h * .5, 0, 0, 7); g.stroke(); }, 256, 128);
    const ball = new T.Mesh(new T.SphereGeometry(.12, 24, 16), new T.MeshStandardMaterial({ map: bt, roughness: .8 })); ball.position.set(.38, .5, .12); a.add(ball);
    parts(a).arms[1].rotation.z = .6;
    scene.add(a); a.position.set(-1, 0, Z0 - 14);
    const n = { g: a, target: null, wait: .5, speed: .6, phase: 3.1, look: 1 }; w.npcs.push(n); w.special.push({ kind: 'ball', n, ball });
  }
}

export function updSpecial(t: number): void {
  w.special.forEach(sp => {
    if (sp.kind === 'power') {
      if (t > sp.next) { sp.next = t + .12; const goal = 9001; if (sp.v < goal) sp.v = Math.min(goal, sp.v + Math.floor(80 + Math.random() * 900)); drawPower(sp.pw, sp.v >= goal ? '9 001 !!' : String(sp.v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')); if (sp.v >= goal && Math.random() < .02) sp.v = 0; }
    } else if (sp.kind === 'ball') { const walking = sp.n.wait <= 0; const f = walking ? 5.5 : 3.2; sp.ball.position.y = .14 + Math.abs(Math.sin(t * f)) * .42; sp.ball.rotation.x = t * 4; }
  });
}
