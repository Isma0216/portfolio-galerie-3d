// Site 2D — page d'accueil (/). Remplace les <script> de l'ancien index.html.
import './globals';
import './main.js';
import './fx.js';
import './scene3d.js';
import { initRideau } from '../transition/rideau';
import { initUmami } from '../analytics/umami';
import { initCursor } from '../ui/cursor';

initRideau();
initUmami('2d');
initCursor(); // même curseur doré que dans la galerie
// si la scène 3D (ordinateur portable) n'a pas démarré au bout de 9 s, on revient au rendu sans WebGL
setTimeout(() => { const d = document.documentElement; if (!d.classList.contains('gl-on')) d.classList.remove('webgl'); }, 9000);

// Créations : les vidéos (Pointeo, Gestion de stages) se lancent quand elles sont à l'écran, et se mettent en pause sinon.
// Rien n'est téléchargé avant (preload="none") ; pas de lecture automatique si « réduire les animations ».
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) v.play().catch(() => { /* lecture refusée : l'affiche reste visible */ }); else v.pause();
  }), { threshold: .4 });
  document.querySelectorAll<HTMLVideoElement>('.oeuvre video').forEach(v => io.observe(v));
}
