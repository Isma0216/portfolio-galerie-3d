// Point d'entrée léger : interface + rideau tout de suite, la 3D est chargée ensuite (prototype l. 326–342).
import './styles/main.css';
import { SITE } from './data/site';
import { initCurtain, setProgress, noGL } from './ui/curtain';
import { initPanel } from './ui/panel';
import { initPlan } from './ui/plan';
import { initTour } from './ui/tour';
import { initSecrets } from './ui/secrets';
import { initSimple } from './ui/simple-mode';
import { initCursor } from './ui/cursor';
import { initAnalytics } from './analytics/track';
import { initRideau } from './transition/rideau';

// lien du CV (en-tête) ; '#' tant que le PDF n'est pas déposé dans public/cv/
const cvTop = document.getElementById('cvTop') as HTMLAnchorElement;
cvTop.href = SITE.cv; if (SITE.cv !== '#') cvTop.setAttribute('download', '');

initPanel();
initPlan();
initTour();
initSecrets();
initSimple();
initCursor();
initCurtain();
initAnalytics();
initRideau();

setProgress(.08);
function startLoad(): void {
  // Three.js + la scène sont dans un fichier séparé, téléchargé seulement maintenant
  import('./scene/index')
    .then(m => { setProgress(.35); setTimeout(() => m.init().catch(e => { console.error('INIT', e); noGL(); }), 30); })
    .catch(e => { console.error('CHARGEMENT 3D', e); noGL(); });
}
// le rideau est peint d'abord, la 3D se charge ensuite
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(startLoad, 150)));
