import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const NOISE = /* glsl */`
uniform float uTime; uniform float uAmp; uniform float uFreq;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
vec3 dispP(vec3 p){
  vec3 n=normalize(p);
  float d=snoise(n*uFreq+vec3(uTime*.22,uTime*.17,uTime*.12))*uAmp
         +snoise(n*uFreq*1.9-vec3(uTime*.15))*uAmp*.16;
  return p+n*d;
}
`;
const BEGIN_NORMAL = /* glsl */`
  vec3 nrm0=normalize(position);
  vec3 tng=normalize(abs(nrm0.y)>.99?cross(nrm0,vec3(1.,0.,0.)):cross(nrm0,vec3(0.,1.,0.)));
  vec3 btg=cross(nrm0,tng);
  float eps=.012;
  vec3 p0=dispP(position);
  vec3 pa=dispP(position+tng*eps);
  vec3 pb=dispP(position+btg*eps);
  vec3 objectNormal=normalize(cross(pa-p0,pb-p0));
`;

function radialTexture(inner, outer, mid) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); if (mid) mid.forEach(([o, col]) => gr.addColorStop(o, col)); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;

const STAR_VS = /* glsl */`
attribute float aSize; attribute float aPhase;
uniform float uTime; uniform float uPR;
varying float vTw;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPR * (7.0 / -mv.z);
  vTw = 0.55 + 0.45 * sin(uTime * (0.5 + fract(aPhase) * 1.6) + aPhase * 6.2831);
}`;
const STAR_FS = /* glsl */`
uniform float uOpacity;
varying float vTw;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d); a *= a;
  a *= vTw * uOpacity;
  gl_FragColor = vec4(vec3(1.0, 0.93, 0.82) * a, a);
}`;

const MORPH_VS = /* glsl */`
attribute vec3 aA; attribute vec3 aB; attribute vec4 aR;
uniform mat4 uHero; uniform mat4 uLap; uniform vec4 uRect; uniform vec2 uScreen; uniform vec2 uHeroC;
uniform float uM; uniform float uPR; uniform float uTime;
varying float vA; varying float vGlow;
void main(){
  vec4 ca = uHero * vec4(aA, 1.0); vec2 na = ca.xy / ca.w;
  vec4 cb = uLap * vec4(aB, 1.0);  vec2 nb = cb.xy / cb.w;
  vec2 sb = (uRect.xy + (nb * 0.5 + 0.5) * uRect.zw) / uScreen * 2.0 - 1.0;
  float t = clamp((uM - aR.x * 0.3) / 0.7, 0.0, 1.0);
  float e = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  float arc = sin(3.14159 * e);
  vec2 d = sb - na; vec2 nrm = normalize(vec2(-d.y, d.x) + 1e-5);
  vec2 burst = normalize(na - uHeroC + 1e-5) * arc * (1.0 - e) * 0.45 * aR.y;
  vec2 swirl = vec2(sin(uTime * 1.3 + aR.z * 6.28), cos(uTime * 1.1 + aR.w * 6.28)) * 0.035 * arc;
  vec2 p = mix(na, sb, e) + nrm * arc * (aR.y - 0.5) * 0.8 + burst + swirl;
  gl_Position = vec4(p, 0.0, 1.0);
  gl_PointSize = (2.0 + aR.z * 3.2) * uPR * (1.0 + arc * 0.9);
  vA = smoothstep(0.0, 0.06, uM) * (1.0 - smoothstep(0.92, 1.0, uM));
  vGlow = arc;
}`;
const MORPH_FS = /* glsl */`
varying float vA; varying float vGlow;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d); a *= a * vA;
  vec3 c = mix(vec3(0.95, 0.7, 0.32), vec3(1.0, 0.93, 0.75), vGlow * 0.7);
  gl_FragColor = vec4(c * a * 1.35, a);
}`;

async function main() {
  const canvas = document.getElementById('gl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 860px)').matches;
  const dpr = devicePixelRatio || 1;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let morph = 0;   // 0 = sculpture, 1 = premier portable

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // netteté : jusqu'à 2× (écrans Retina / téléphones), plancher élevé pour ne jamais devenir flou
  const PR_MAX = Math.min(dpr, 2), PR_MIN = Math.min(dpr, small ? 1.5 : 1.25);
  let pr = PR_MAX;
  renderer.setPixelRatio(pr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const ptr = { x: 0, y: 0, tx: 0, ty: 0, vel: 0 };
  addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
    ptr.vel = Math.min(1, ptr.vel + Math.hypot(nx - ptr.tx, ny - ptr.ty) * 3);
    ptr.tx = nx; ptr.ty = ny;
  }, { passive: true });

  /* ============ accueil : ciel étoilé + sculpture d'or liquide (plein écran) ============ */
  const heroEl = document.querySelector('.hero');
  const hero = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(32, 1, 0.1, 100) };
  hero.scene.environment = env;
  hero.camera.position.set(0, 0, 7.2);
  const FOV_H = 2 * 7.2 * Math.tan(THREE.MathUtils.degToRad(16));

  // étoiles
  const NS = small ? 700 : 1400;
  const sp = new Float32Array(NS * 3), ss = new Float32Array(NS), sph = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    sp.set([(Math.random() * 2 - 1) * 1.7, -1.35 + Math.random() * 1.95, -5 + Math.random() * 6.5], i * 3);
    const big = Math.random() < 0.06;
    ss[i] = big ? 3.2 + Math.random() * 2.2 : 1.1 + Math.random() * 1.8;
    sph[i] = Math.random() * 10;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('aSize', new THREE.BufferAttribute(ss, 1));
  sg.setAttribute('aPhase', new THREE.BufferAttribute(sph, 1));
  const starU = { uTime: { value: 0 }, uPR: { value: pr }, uOpacity: { value: 1 } };
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: starU, vertexShader: STAR_VS, fragmentShader: STAR_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  stars.frustumCulled = false;
  hero.scene.add(stars);

  // sculpture
  const root = new THREE.Group(), spin = new THREE.Group(); root.add(spin); hero.scene.add(root);
  const uniforms = { uTime: { value: 3 }, uAmp: { value: 0.22 }, uFreq: { value: 0.78 } };
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a64e, metalness: 1, roughness: 0.13, envMapIntensity: 1.35 });
  goldMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = NOISE + sh.vertexShader
      .replace('#include <beginnormal_vertex>', BEGIN_NORMAL)
      .replace('#include <begin_vertex>', 'vec3 transformed = p0;');
  };
  spin.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.32, small ? 56 : 64), goldMat));

  const ringMat = new THREE.MeshStandardMaterial({ color: 0xe6bd6c, metalness: 1, roughness: 0.25 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.012, 12, 180), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.007, 12, 200), ringMat);
  const r1 = new THREE.Group(), r2 = new THREE.Group();
  r1.rotation.set(1.18, 0.32, 0); r2.rotation.set(1.42, -0.55, 0.4);
  r1.add(ring1); r2.add(ring2); root.add(r1, r2);

  const obsidian = new THREE.MeshStandardMaterial({ color: 0x15151b, metalness: 0.4, roughness: 0.1 });
  const geos = [new THREE.OctahedronGeometry(0.15), new THREE.IcosahedronGeometry(0.12, 0), new THREE.SphereGeometry(0.085, 20, 12),
    new THREE.TetrahedronGeometry(0.15), new THREE.BoxGeometry(0.15, 0.15, 0.15)];
  const floaters = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(geos[i % geos.length], i % 3 === 0 ? ringMat : obsidian);
    m.userData = { r: 1.85 + (i * 0.37) % 1.0, sp: (0.12 + (i % 4) * 0.05) * (i % 2 ? 1 : -1), ph: i * 2.1, tilt: ((i * 0.7) % 1.2) - 0.6, rs: 0.4 + (i % 3) * 0.3 };
    floaters.push(m); root.add(m);
  }
  const k1 = new THREE.DirectionalLight(0xfff0d8, 1.8); k1.position.set(3, 4, 5);
  const k2 = new THREE.DirectionalLight(0x8fb0ff, 0.7); k2.position.set(-4, -2, 2);
  hero.scene.add(k1, k2);
  let amp = 0.22;

  function updateHero(dt, t, W, H) {
    const r = heroEl.getBoundingClientRect();
    const s = Math.max(0, -r.top / H);                       // 0 en haut, 1 = une hauteur d'écran défilée
    const fade = 1 - THREE.MathUtils.smoothstep(s, 0.45, 1.35); // les étoiles s'estompent vers la section suivante
    hero.camera.aspect = W / H; hero.camera.updateProjectionMatrix();
    const visH = FOV_H, visW = visH * hero.camera.aspect;
    starU.uOpacity.value = fade; starU.uTime.value = reduce ? 0 : t; starU.uPR.value = pr;
    stars.scale.set(visW * 0.62, visH, 1);
    stars.position.y = s * visH * 0.55;
    if (!reduce) stars.rotation.z = Math.sin(t * 0.03) * 0.02;

    morph = reduce ? 0 : THREE.MathUtils.smoothstep(s, 0.1, 0.95);
    const shrink = 1 - THREE.MathUtils.smoothstep(morph, 0.02, 0.4);
    const heroOn = r.bottom > -H * 0.15 && shrink > 0.01;
    root.visible = heroOn;
    if (heroOn) {
      const portrait = W / H < 1.05;
      const bx = portrait ? 0 : visW * 0.29, by = portrait ? visH * 0.27 : 0.05;
      root.position.set(bx, by + s * visH, 0);           // suit la page exactement
      hero.baseScale = portrait ? 0.5 : 0.68;
      root.scale.setScalar(hero.baseScale * shrink);
      if (!reduce) {
        uniforms.uTime.value += dt * (0.85 + ptr.vel * 1.2);
        amp = lerp(amp, 0.2 + ptr.vel * 0.12, 0.05);
        uniforms.uAmp.value = amp;
        spin.rotation.y += dt * 0.12; spin.rotation.z += dt * 0.04;
        ring1.rotation.z += dt * 0.16; ring2.rotation.z -= dt * 0.1;
        for (const f of floaters) {
          const u = f.userData, a = u.ph + t * u.sp;
          f.position.set(Math.cos(a) * u.r, Math.sin(a * 1.3) * 0.35 + u.tilt * Math.sin(a), Math.sin(a) * u.r);
          f.rotation.x += dt * u.rs; f.rotation.y += dt * u.rs * 0.7;
        }
      } else if (!updateHero.placed) {
        floaters.forEach(f => { const u = f.userData; f.position.set(Math.cos(u.ph) * u.r, u.tilt * 0.5, Math.sin(u.ph) * u.r); });
        updateHero.placed = true;
      }
      root.rotation.y = lerp(root.rotation.y, ptr.x * 0.45 + s * 1.1, 0.05);
      root.rotation.x = lerp(root.rotation.x, ptr.y * 0.28 + s * 0.35, 0.05);
    }
    ptr.vel *= 0.94;
    if (!heroOn && morph > 0 && morph < 1) {   // la sculpture a disparu : on garde sa pose pour les particules
      const portrait = W / H < 1.05;
      root.position.set(portrait ? 0 : visW * 0.29, (portrait ? visH * 0.27 : 0.05) + s * visH, 0);
      hero.baseScale = portrait ? 0.5 : 0.68;
    }
    return heroOn || fade > 0.004;
  }

  /* ============ halos de couleur : plein écran, derrière tout ============ */
  const glowScene = new THREE.Scene();
  const glowCam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const glowTex = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)', [[0.3, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(255,255,255,0.16)']]);

  /* ============ projets : portables Blender ============ */
  const bin = await (await fetch('/site/laptop.glb')).arrayBuffer();
  const gltf = await new Promise((res, rej) => new GLTFLoader().parse(bin, '', res, rej));
  const shadowTex = radialTexture('rgba(0,0,0,0.8)', 'rgba(0,0,0,0)');
  const laptops = [];

  for (const [idx, article] of [...document.querySelectorAll('.project')].entries()) {
    const el = article.querySelector('.plate'); if (!el) continue;
    const accent = new THREE.Color(article.dataset.accent || '#D4AF5A');
    const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.65;
    const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 100);
    camera.position.set(0, 2.35, 6.8); camera.lookAt(0, 0.8, -0.1);

    const model = gltf.scene.clone(true);
    const lid = model.getObjectByName('Lid');
    const scrMat = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
    model.getObjectByName('Screen').material = scrMat;
    const img = el.querySelector('.shot-img');
    if (img) {
      const im = new Image(); im.src = img.currentSrc || img.src;
      try { await im.decode(); } catch (e) { }
      const tex = new THREE.Texture(im);
      tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const ia = im.naturalWidth / im.naturalHeight, sa = 1.6;
      if (ia > sa) { tex.repeat.set(sa / ia, 1); tex.offset.set(0.04, 0); } else tex.repeat.set(1, ia / sa);
      tex.needsUpdate = true; scrMat.map = tex;
    }
    let pageMax = 0;
    const pageSrc = article.dataset.pageSrc;
    if (pageSrc) {
      const pim = new Image(); pim.src = pageSrc;
      try {
        await pim.decode();
        const pt = new THREE.Texture(pim);
        pt.colorSpace = THREE.SRGBColorSpace; pt.flipY = false;
        pt.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const frac = Math.min(1, (pim.naturalWidth / 1.6) / pim.naturalHeight);
        pt.repeat.set(1, frac); pageMax = 1 - frac;
        pt.needsUpdate = true; scrMat.map = pt;
      } catch (e) { }
    }
    const g = new THREE.Group(); g.add(model); scene.add(g);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.6 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; g.add(shadow);
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(2, 5, 4);
    const rim = new THREE.PointLight(accent, 45, 14, 2); rim.position.set(-2.6, 2.6, -2.2);
    const fill = new THREE.PointLight(accent, 6, 10, 2); fill.position.set(2.6, 0.7, 2.2);
    scene.add(key, rim, fill);

    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: accent, transparent: true,
      opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
    glowScene.add(glow);

    const st = { open: 0, want: false, hover: 0, lx: 0, ly: 0, ph: idx * 1.7, in: false, sy: 0 };
    el.addEventListener('pointerenter', () => st.in = true);
    el.addEventListener('pointerleave', () => { st.in = false; st.lx = st.ly = 0; });
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect();
      st.lx = (e.clientX - b.left) / b.width * 2 - 1; st.ly = (e.clientY - b.top) / b.height * 2 - 1;
    }, { passive: true });
    el.addEventListener('focus', () => st.in = true);
    el.addEventListener('blur', () => st.in = false);

    laptops.push({
      el, scene, camera, glow, article, g, model, lid, st,
      update(dt, t, r, H) {
        // ouvert quand il est le centre de l'attention, fermé sinon (avec hystérésis)
        const ar = article.getBoundingClientRect(), W = innerWidth;
        const d = Math.max(Math.abs(r.top + r.height / 2 - H / 2) / H, Math.abs(ar.left + ar.width / 2 - W / 2) / W);
        if (d < 0.3) st.want = true; else if (d > 0.44) st.want = false;
        const target = (st.want || st.in) ? 1 : 0;
        st.open = reduce ? target : lerp(st.open, target, Math.min(1, dt * 1.9));
        if (idx === 0 && morph > 0.5) st.open = 1;   // les particules forment un portable ouvert
        st.hover = lerp(st.hover, st.in ? 1 : 0, Math.min(1, dt * 6));
        const e = st.open * st.open * (3 - 2 * st.open);
        lid.rotation.x = lerp(1.56, -0.25, e);
        scrMat.color.setScalar(clamp((e - 0.45) / 0.55, 0, 1) * (0.9 + st.hover * 0.1));
        rim.intensity = 45 * (0.2 + 0.8 * e); fill.intensity = 6 * e;
        const sway = reduce ? 0 : Math.sin(t * 0.5 + st.ph) * 0.07 * (1 - st.hover);
        g.rotation.y = lerp(g.rotation.y, -0.42 + sway + st.lx * 0.32 * st.hover, Math.min(1, dt * 4));
        g.rotation.x = lerp(g.rotation.x, st.ly * 0.1 * st.hover, Math.min(1, dt * 4));
        g.position.y = (reduce ? 0 : Math.sin(t * 0.9 + st.ph) * 0.035) + st.hover * 0.14;
        shadow.material.opacity = 0.62 - st.hover * 0.25;
        shadow.scale.setScalar(1 + st.hover * 0.08);
        // grand halo libre autour du portable
        glow.material.opacity = e * (0.42 + st.hover * 0.12);
        glow.position.set(r.left + r.width * 0.5, H - (r.top + r.height * 0.5), 0);
        glow.scale.set(Math.max(r.width * 2.6, 760), r.height * 3.0, 1);
        glow.visible = e > 0.003 && !(idx === 0 && morph < 0.96);
        // la capture défile sur l'écran : au survol (ordi) ou quand le portable est au centre (mobile)
        if (scrMat.map && pageMax) {
          const go = !reduce && e > 0.95 && (st.in || (!canHover && st.want));
          st.sy = go ? Math.min(pageMax, st.sy + dt * pageMax / 11) : lerp(st.sy, 0, Math.min(1, dt * 2.5));
          scrMat.map.offset.y = st.sy;
        }
        article.style.setProperty('--open', e.toFixed(3));
        return e;
      }
    });
  }

  /* ============ transition : sculpture → particules → premier portable ============ */
  let morphPts = null;
  if (!reduce && laptops.length) {
    const NP = small ? 3000 : 6500;
    const aA = new Float32Array(NP * 3), aB = new Float32Array(NP * 3), aR = new Float32Array(NP * 4);
    for (let i = 0; i < NP; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = 1.32 * (1 + Math.random() * 0.18), q = Math.sqrt(1 - u * u);
      aA.set([rr * q * Math.cos(th), rr * u, rr * q * Math.sin(th)], i * 3);
      aR.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    }
    // échantillonnage de la surface du portable (écran ouvert)
    const ref = gltf.scene.clone(true);
    ref.getObjectByName('Lid').rotation.x = -0.25; ref.updateMatrixWorld(true);
    const tris = []; let total = 0; const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    ref.traverse(o => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index;
      const cnt = idx ? idx.count : pos.count;
      for (let k = 0; k < cnt; k += 3) {
        const i0 = idx ? idx.getX(k) : k, i1 = idx ? idx.getX(k + 1) : k + 1, i2 = idx ? idx.getX(k + 2) : k + 2;
        va.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld);
        vb.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld);
        vc.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
        const area = vb.clone().sub(va).cross(vc.clone().sub(va)).length() * 0.5;
        if (area < 1e-6) continue;
        total += area; tris.push([total, va.clone(), vb.clone(), vc.clone()]);
      }
    });
    for (let i = 0; i < NP; i++) {
      const x = Math.random() * total; let lo = 0, hi = tris.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (tris[mid][0] < x) lo = mid + 1; else hi = mid; }
      const [, A, B, C] = tris[lo]; let r1 = Math.random(), r2 = Math.random(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
      aB.set([A.x + (B.x - A.x) * r1 + (C.x - A.x) * r2, A.y + (B.y - A.y) * r1 + (C.y - A.y) * r2, A.z + (B.z - A.z) * r1 + (C.z - A.z) * r2], i * 3);
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
    mg.setAttribute('aA', new THREE.BufferAttribute(aA, 3));
    mg.setAttribute('aB', new THREE.BufferAttribute(aB, 3));
    mg.setAttribute('aR', new THREE.BufferAttribute(aR, 4));
    const mu = { uHero: { value: new THREE.Matrix4() }, uLap: { value: new THREE.Matrix4() }, uRect: { value: new THREE.Vector4() },
      uScreen: { value: new THREE.Vector2() }, uHeroC: { value: new THREE.Vector2() }, uM: { value: 0 }, uPR: { value: pr }, uTime: { value: 0 } };
    const pts = new THREE.Points(mg, new THREE.ShaderMaterial({ uniforms: mu, vertexShader: MORPH_VS, fragmentShader: MORPH_FS,
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false;
    const ms = new THREE.Scene(); ms.add(pts);
    const tmp = new THREE.Matrix4(), q4 = new THREE.Quaternion(), one = new THREE.Vector3(), c4 = new THREE.Vector4();
    morphPts = {
      draw(t, W, H) {
        const l = laptops[0], r = l.el.getBoundingClientRect();
        const mx = r.width * 0.14, my = r.height * 0.14, VW = r.width + 2 * mx, VH = r.height + 2 * my;
        l.camera.aspect = VW / VH; l.camera.updateProjectionMatrix(); l.camera.updateMatrixWorld();
        l.scene.updateMatrixWorld(true);
        hero.camera.updateMatrixWorld();
        one.setScalar(hero.baseScale || 0.68);
        tmp.compose(root.position, root.quaternion, one);
        mu.uHero.value.multiplyMatrices(hero.camera.projectionMatrix, hero.camera.matrixWorldInverse).multiply(tmp);
        mu.uLap.value.multiplyMatrices(l.camera.projectionMatrix, l.camera.matrixWorldInverse).multiply(l.g.matrixWorld);
        mu.uRect.value.set(r.left - mx, H - (r.top - my + VH), VW, VH);
        mu.uScreen.value.set(W, H);
        c4.set(root.position.x, root.position.y, root.position.z, 1).applyMatrix4(hero.camera.matrixWorldInverse).applyMatrix4(hero.camera.projectionMatrix);
        mu.uHeroC.value.set(c4.x / c4.w, c4.y / c4.w);
        mu.uM.value = morph; mu.uPR.value = pr; mu.uTime.value = t;
        renderer.render(ms, hero.camera);
      }
    };
  }

  /* ============ boucle de rendu ============ */
  let last = performance.now(), started = false, ema = 16, slow = 0, fast = 0, dirty = true, warm = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const raw = now - last, dt = Math.min(0.05, raw / 1000); last = now; const t = now / 1000;

    // qualité adaptative : si ça rame, on baisse la résolution
    ema = ema * 0.95 + raw * 0.05;
    // qualité adaptative : ignore les 4 premières secondes (chargement), baisse si ça rame vraiment, remonte si c'est fluide
    warm += raw;
    if (warm > 4000) {
      if (ema > 28 && pr > PR_MIN) { fast = 0; if (++slow > 120) { pr = Math.max(PR_MIN, pr - 0.25); renderer.setPixelRatio(pr); slow = 0; } }
      else if (ema < 15 && pr < PR_MAX) { slow = 0; if (++fast > 240) { pr = Math.min(PR_MAX, pr + 0.25); renderer.setPixelRatio(pr); fast = 0; } }
      else { slow = 0; fast = 0; }
    }

    ptr.x = lerp(ptr.x, ptr.tx, 0.06); ptr.y = lerp(ptr.y, ptr.ty, 0.06);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.floor(W * pr) || canvas.height !== Math.floor(H * pr)) renderer.setSize(W, H, false);

    const heroVisible = updateHero(dt, t, W, H);
    const lapVis = [];
    let glowOn = false;
    for (const l of laptops) {
      const r = l.el.getBoundingClientRect();
      const e = l.update(dt, t, r, H);
      if (e > 0.003 && r.bottom > -H && r.top < 2 * H) glowOn = true;
      const mx = r.width * 0.14, my = r.height * 0.14;
      const L = r.left - mx, T = r.top - my, VW = r.width + 2 * mx, VH = r.height + 2 * my;
      const hidden = morphPts && l === laptops[0] && morph < 0.96;
      if (!hidden && T + VH > 0 && T < H && L + VW > 0 && L < W) lapVis.push([l, L, H - (T + VH), VW, VH]);
    }
    const morphOn = morphPts && morph > 0.001 && morph < 0.999;
    const anything = heroVisible || glowOn || lapVis.length || morphOn;
    if (!anything && !dirty) return;     // rien à l'écran : on ne dessine rien
    dirty = !!anything;

    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    renderer.clear();
    if (glowOn) {
      glowCam.left = 0; glowCam.right = W; glowCam.top = H; glowCam.bottom = 0; glowCam.updateProjectionMatrix();
      renderer.render(glowScene, glowCam);
    }
    if (heroVisible) { renderer.clearDepth(); renderer.render(hero.scene, hero.camera); }
    renderer.setScissorTest(true);
    for (const [l, L, y, VW, VH] of lapVis) {
      renderer.setViewport(L, y, VW, VH); renderer.setScissor(L, y, VW, VH);
      l.camera.aspect = VW / VH; l.camera.updateProjectionMatrix();
      renderer.clearDepth();
      renderer.render(l.scene, l.camera);
    }
    if (morphOn) {
      renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
      morphPts.draw(t, W, H);
    }
    if (!started) { started = true; document.documentElement.classList.add('gl-on'); }
  }
  requestAnimationFrame(frame);
}

main().catch(err => {
  console.warn('3D désactivée :', err);
  document.documentElement.classList.remove('webgl');
});

