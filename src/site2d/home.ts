// Site 2D — page d'accueil (/). Remplace les <script> de l'ancien index.html.
import './fonts.css';
import './site.css';
import './globals';
import './main.js';
import './fx.js';
import './scene3d.js';
import { initRideau } from '../transition/rideau';
import { initUmami } from '../analytics/umami';

initRideau();
initUmami('2d');
// si la scène 3D (ordinateur portable) n'a pas démarré au bout de 9 s, on revient au rendu sans WebGL
setTimeout(() => { const d = document.documentElement; if (!d.classList.contains('gl-on')) d.classList.remove('webgl'); }, 9000);
