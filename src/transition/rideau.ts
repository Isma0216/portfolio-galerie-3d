/* Passage entre le site 2D (/) et la galerie 3D (/galerie/) avec le rideau de la galerie.
   - 2D → 3D : le rideau descend sur le site 2D, puis la galerie s'ouvre toute seule une fois chargée.
   - 3D → 2D : le rideau descend sur la galerie, puis se relève sur le site 2D.
   Les drapeaux passent par sessionStorage (rien n'est envoyé ni conservé après la fermeture de l'onglet). */
import './rideau.css';
import { track } from '../analytics/umami';

/** lu par public/early.js (site 2D) : lever le rideau à l'arrivée */
export const ARRIVEE_2D = 'iz-rideau';
/** lu par la galerie : entrer automatiquement une fois chargée */
export const ENTREE_AUTO_3D = 'iz-entree-auto';
export const URL_2D = '/', URL_3D = '/galerie/';

const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUREE = reduce ? 360 : 1080;

/** charge la police du nom (Cormorant italique) puis l'affiche sur le rideau */
function police(): void {
  if (html.classList.contains('iz-rideau-police')) return;
  const ok = () => html.classList.add('iz-rideau-police');
  if (!document.fonts?.load) { ok(); return; }
  Promise.race([document.fonts.load('italic 600 48px "Cormorant Garamond Variable"'), new Promise(r => setTimeout(r, 900))]).then(ok, ok);
}

function store(k: string): void { try { sessionStorage.setItem(k, '1'); } catch { /* navigation privée stricte */ } }
/** lit et efface un drapeau */
export function flag(k: string): boolean { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v !== null; } catch { return false; } }

let leaving = false;
/** fait descendre le rideau puis change de page */
export function descendreRideau(url: string, vers: '2d' | '3d'): void {
  if (leaving) return; leaving = true;
  track('bascule', { vers });
  if (vers === '3d') store(ENTREE_AUTO_3D); else store(ARRIVEE_2D);
  if (!html.dataset.rideauTexte) html.dataset.rideauTexte = 'Ismaël Zerouali';
  police();
  html.classList.add('iz-rideau');
  void html.offsetWidth; // point de départ (en haut, hors écran) avant l'animation
  requestAnimationFrame(() => html.classList.add('iz-rideau-bas'));
  setTimeout(() => { location.href = url; }, DUREE + 60);
}

/** arrivée sur le site 2D avec le rideau baissé (posé par early.js) : on le lève */
function leverRideau(): void {
  if (!html.classList.contains('iz-rideau-bas')) return;
  police();
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    html.classList.remove('iz-rideau-bas');
    setTimeout(() => html.classList.remove('iz-rideau'), DUREE + 60);
  }));
  // on attend les polices (titre) pour lever sur une page déjà en place, sans dépasser 700 ms
  Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 700))]).then(go);
}

/** branche les liens / boutons [data-go3d] et [data-go2d] */
export function initRideau(): void {
  leverRideau();
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLElement>('[data-go3d],[data-go2d]');
    if (!a || (e as MouseEvent).ctrlKey || (e as MouseEvent).metaKey || (e as MouseEvent).shiftKey) return;
    e.preventDefault();
    if (a.hasAttribute('data-go3d')) descendreRideau(URL_3D, '3d'); else descendreRideau(URL_2D, '2d');
  });
  // préchargement de la galerie au survol / au focus du bouton (page HTML seulement, très léger)
  let pre = false;
  const prefetch = () => { if (pre) return; pre = true; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = URL_3D; document.head.appendChild(l); };
  document.querySelectorAll('[data-go3d]').forEach(b => { b.addEventListener('pointerenter', prefetch, { once: true }); b.addEventListener('focus', prefetch, { once: true }); b.addEventListener('touchstart', prefetch, { once: true, passive: true }); });
  // on quitte la page par le rideau : pas de fondu « View Transition » du navigateur par-dessus
  addEventListener('pageswap', e => { if (leaving) (e as Event & { viewTransition?: { skipTransition(): void } | null }).viewTransition?.skipTransition(); });
  // retour arrière du navigateur (page restaurée depuis le cache) : on enlève le rideau
  addEventListener('pageshow', e => { if (e.persisted) { leaving = false; html.classList.remove('iz-rideau', 'iz-rideau-bas'); } });
}
