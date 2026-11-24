/* Statistiques de visite respectueuses de la vie privée (chantier 2) — Umami.
   Pas de cookie, pas d'adresse IP stockée, pas de bandeau de consentement : Umami ne dépose rien sur l'appareil
   et ne garde que des compteurs (pages, provenance, appareil, pays, événements).
   Activé seulement si VITE_UMAMI_WEBSITE_ID est défini (fichier .env ou variables Netlify),
   et seulement sur le vrai domaine (data-domains) : rien n'est compté en local.

   Événements envoyés (visibles dans Umami › Événements) :
   - entree-galerie      { appareil }                  le visiteur passe le rideau
   - fiche               { fiche, source }             une fiche est ouverte (source : visiteur ou visite-guidee)
   - temps-fiche         { fiche, duree }              temps passé sur la fiche (tranche), à la fermeture
   - clic                { cible, fiche? }             cv, github, telephone, email, site-client, pointeo, autre
   - visite-guidee       { etat }                      debut, terminee, arretee
   - mode-simple         { depuis }                    rideau ou galerie
   - secret              { secret, total }             un des 7 secrets trouvé
   - son                 { etat }                      son activé / coupé
   - duree-visite        { duree }                     temps total sur la page (tranche), quand on quitte
   - sans-3d                                           WebGL indisponible sur l'appareil */
import { on } from '../core/events';
import { ui } from '../core/state';
import { D } from '../data/fiches';

type Data = Record<string, string | number | boolean>;
interface Umami { track: (name: string, data?: Data) => void }
declare global { interface Window { umami?: Umami } }

const ID = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
const SRC = (import.meta.env.VITE_UMAMI_SCRIPT as string | undefined) || 'https://cloud.umami.is/script.js';
const SITE = import.meta.env.VITE_SITE_URL as string | undefined;
const queue: [string, Data | undefined][] = [];

export function track(name: string, data?: Data): void {
  if (!ID) return;
  if (window.umami) window.umami.track(name, data); else queue.push([name, data]);
}

/** tranches de durée lisibles dans le tableau de bord (des valeurs exactes seraient illisibles) */
function bucket(s: number): string {
  return s < 10 ? '0-10 s' : s < 30 ? '10-30 s' : s < 60 ? '30 s-1 min' : s < 180 ? '1-3 min' : s < 600 ? '3-10 min' : '10 min +';
}

function classify(a: HTMLAnchorElement): string | null {
  const h = a.getAttribute('href') || '';
  if (h.startsWith('tel:')) return 'telephone';
  if (h.startsWith('mailto:')) return 'email';
  if (a.matches('.cv') || /\bCV\b/.test(a.textContent || '')) return 'cv';
  if (/github\.com\/Isma0216\/Pointeo/i.test(h)) return 'pointeo';
  if (/github\.com/i.test(h)) return 'github';
  if (/^https?:/.test(h)) return 'site-client';
  return null;
}

export function initAnalytics(): void {
  if (!ID) return;
  const s = document.createElement('script');
  s.defer = true; s.src = SRC;
  s.dataset.websiteId = ID;
  if (SITE) s.dataset.domains = new URL(SITE).hostname; // uniquement sur le domaine public
  s.dataset.doNotTrack = 'true'; // respecte « Ne pas me suivre » du navigateur
  s.onload = () => { queue.splice(0).forEach(([n, d]) => window.umami?.track(n, d)); };
  document.head.appendChild(s);

  on('enter', () => track('entree-galerie', { appareil: ui.mob ? 'telephone' : 'ordinateur' }));
  on('fiche:open', d => track('fiche', { fiche: d.id, source: d.source }));
  on('fiche:close', d => { if (d.secondes >= 3) track('temps-fiche', { fiche: d.id, duree: bucket(d.secondes) }); });
  on('tour:start', () => track('visite-guidee', { etat: 'debut' }));
  on('tour:end', d => track('visite-guidee', { etat: d.complete ? 'terminee' : 'arretee' }));
  on('simple:open', d => track('mode-simple', { depuis: d.depuis }));
  on('secret', d => track('secret', { secret: d.id, total: d.total }));
  on('sound', d => track('son', { etat: d.on ? 'active' : 'coupe' }));
  on('webgl:indisponible', () => track('sans-3d'));

  // clics sur les liens (CV, GitHub, téléphone, e-mail, sites clients) : un seul écouteur pour toute la page
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]'); if (!a) return;
    const cible = classify(a); if (!cible) return;
    const data: Data = { cible };
    if (ui.open && a.closest('#panel')) data.fiche = D[ui.cur].id;
    if (a.closest('#simple')) data.depuis = 'mode-simple';
    track('clic', data);
  }, { capture: true });

  // temps total sur la page, envoyé quand le visiteur quitte ou change d'onglet
  const t0 = performance.now(); let sent = '';
  const leave = () => { const b = bucket((performance.now() - t0) / 1000); if (b !== sent) { sent = b; track('duree-visite', { duree: b }); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
  addEventListener('pagehide', leave);
}
