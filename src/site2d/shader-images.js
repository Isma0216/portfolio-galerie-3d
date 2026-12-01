import * as THREE from 'three';

// Shader sur images : chaque <img data-shader> est redessinée dans un canvas fixe derrière le contenu.
// L'image reste dans le DOM (accessibilité, repli) et devient transparente une fois sa texture prête.
const root = document.documentElement;
const canvas = document.getElementById('gl-img');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const imgs = [...document.querySelectorAll('img[data-shader]')];

const VS = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = /* glsl */`
uniform sampler2D uTex; uniform float uTime; uniform float uHover; uniform float uVel; uniform float uAlpha;
uniform vec2 uMouse; uniform vec2 uSize;
varying vec2 vUv;
void main(){
  vec2 uv = (vUv - 0.5) * (1.0 - 0.035 * uHover) + 0.5;
  float d = distance(vUv * uSize, uMouse * uSize) / max(uSize.x, uSize.y);
  float rip = sin(d * 42.0 - uTime * 5.0) * 0.003 * uHover * smoothstep(0.45, 0.0, d);
  uv += normalize(vUv - uMouse + 1e-4) * rip;
  uv.y += sin(uv.x * 9.0 + uTime * 1.4) * 0.0016 * uHover;
  float sh = uVel * 0.011 + uHover * 0.001;
  vec3 c = vec3(texture2D(uTex, uv + vec2(sh, 0.0)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(sh, 0.0)).b);
  vec2 p = (vUv - 0.5) * uSize; vec2 q = abs(p) - uSize * 0.5 + 14.0;
  float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 14.0;
  float a = uAlpha * (1.0 - smoothstep(-1.0, 1.0, sd));
  gl_FragColor = vec4(c * a, a);
}`;

async function main() {
  if (!canvas || !imgs.length || reduce || !root.classList.contains('webgl')) return;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true });
  let pr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pr); renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1);
  const loader = new THREE.TextureLoader();
  const geo = new THREE.PlaneGeometry(1, 1);

  const items = await Promise.all(imgs.map(img => new Promise(res => {
    loader.load(img.currentSrc || img.src, tex => {
      tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      const u = { uTex: { value: tex }, uTime: { value: 0 }, uHover: { value: 0 }, uVel: { value: 0 }, uAlpha: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uSize: { value: new THREE.Vector2(1, 1) } };
      const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS,
        transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false }));
      mesh.frustumCulled = false; scene.add(mesh);
      const fig = img.closest('figure') || img;
      const it = { img, fig, mesh, u, hover: 0, inside: false };
      fig.addEventListener('pointerenter', () => it.inside = true);
      fig.addEventListener('pointerleave', () => it.inside = false);
      fig.addEventListener('pointermove', e => {
        const b = img.getBoundingClientRect();
        u.uMouse.value.set((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height);
      });
      img.classList.add('sh-ok'); root.classList.add('sh-on');
      res(it);
    }, undefined, () => res(null));
  })));
  const live = items.filter(Boolean);

  let lastY = scrollY, vel = 0, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.floor(W * pr) || canvas.height !== Math.floor(H * pr)) renderer.setSize(W, H, false);
    camera.right = W; camera.bottom = -H; camera.updateProjectionMatrix();
    const v = (scrollY - lastY) / Math.max(dt, 0.001); lastY = scrollY;
    vel += (Math.max(-1, Math.min(1, v / 2500)) - vel) * Math.min(1, dt * 8);
    let any = false;
    for (const it of live) {
      const r = it.img.getBoundingClientRect();
      const vis = r.bottom > 0 && r.top < H && r.width > 2;
      it.mesh.visible = vis; if (!vis) continue; any = true;
      it.hover += ((it.inside ? 1 : 0) - it.hover) * Math.min(1, dt * 5);
      it.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
      it.mesh.scale.set(r.width, r.height, 1);
      it.u.uSize.value.set(r.width, r.height);
      it.u.uTime.value = now / 1000; it.u.uHover.value = it.hover; it.u.uVel.value = vel;
      it.u.uAlpha.value = parseFloat(getComputedStyle(it.fig).opacity) || 0;
    }
    renderer.clear();
    if (any) renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
main().catch(e => { console.warn('shader images désactivé :', e); root.classList.remove('sh-on'); });
