/* Umami : chargement du script et envoi des événements, commun au site 2D et à la galerie 3D.
   Sans cookie, sans adresse IP stockée. Actif seulement si VITE_UMAMI_WEBSITE_ID est défini, et seulement
   sur le domaine public (data-domains) : rien n'est compté en local. */
type Data = Record<string, string | number | boolean>;
interface Umami { track: (name: string, data?: Data) => void }
declare global { interface Window { umami?: Umami } }

const ID = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
const SRC = (import.meta.env.VITE_UMAMI_SCRIPT as string | undefined) || 'https://cloud.umami.is/script.js';
const SITE = import.meta.env.VITE_SITE_URL as string | undefined;
const queue: [string, Data | undefined][] = [];
let started = false;

export const umamiActive = !!ID;

export function track(name: string, data?: Data): void {
  if (!ID) return;
  if (window.umami) window.umami.track(name, data); else queue.push([name, data]);
}

/** tranches de durée lisibles dans le tableau de bord */
export function bucket(s: number): string {
  return s < 10 ? '0-10 s' : s < 30 ? '10-30 s' : s < 60 ? '30 s-1 min' : s < 180 ? '1-3 min' : s < 600 ? '3-10 min' : '10 min +';
}

function classify(a: HTMLAnchorElement): string | null {
  const h = a.getAttribute('href') || '';
  if (h.startsWith('tel:')) return 'telephone';
  if (h.startsWith('mailto:')) return 'email';
  if (a.matches('.cv') || /\bCV\b/.test(a.textContent || '')) return 'cv';
  if (/github\.com\/Isma0216\/Pointeo/i.test(h)) return 'pointeo';
  if (/github\.com/i.test(h)) return 'github';
  if (/linkedin\.com/i.test(h)) return 'linkedin';
  if (/^https?:/.test(h) && !h.includes(location.host)) return 'site-client';
  return null;
}

/** charge Umami une fois + mesure les clics de liens et la durée de visite ; `extra` complète les données d'un clic */
export function initUmami(site: '2d' | '3d', extra?: (a: HTMLAnchorElement) => Data): void {
  if (!ID || started) return; started = true;
  const s = document.createElement('script');
  s.defer = true; s.src = SRC; s.dataset.websiteId = ID;
  if (SITE) s.dataset.domains = new URL(SITE).hostname;
  s.dataset.doNotTrack = 'true';
  s.onload = () => { queue.splice(0).forEach(([n, d]) => window.umami?.track(n, d)); };
  document.head.appendChild(s);

  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]'); if (!a) return;
    const cible = classify(a); if (!cible) return;
    track('clic', { cible, site, ...(extra ? extra(a) : {}) });
  }, { capture: true });

  const t0 = performance.now(); let sent = '';
  const leave = () => { const b = bucket((performance.now() - t0) / 1000); if (b !== sent) { sent = b; track('duree-visite', { duree: b, site }); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
  addEventListener('pagehide', leave);
}
