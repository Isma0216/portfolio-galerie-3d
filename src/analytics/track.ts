/* Statistiques de visite respectueuses de la vie privée (chantier 2) — Umami.
   Pas de cookie, pas d'adresse IP stockée, pas de bandeau de consentement : Umami ne dépose rien sur l'appareil
   et ne garde que des compteurs (pages, provenance, appareil, pays, événements).
   Activé seulement si VITE_UMAMI_WEBSITE_ID est défini (fichier .env ou variables Netlify),
   et seulement sur le vrai domaine (data-domains) : rien n'est compté en local.

   Événements envoyés (visibles dans Umami › Événements) :
   - entree-galerie      { appareil }                  le visiteur passe le rideau
   - fiche               { fiche, source }             une fiche est ouverte (source : visiteur ou visite-guidee)
   - temps-fiche         { fiche, duree }              temps passé sur la fiche (tranche), à la fermeture
   - clic                { cible, site, fiche? }       cv, github, linkedin, telephone, email, site-client, pointeo
   - bascule             { vers }                      passage 2D → 3D ou 3D → 2D (transition/rideau.ts)
   - visite-guidee       { etat }                      debut, terminee, arretee
   - mode-simple         { depuis }                    rideau ou galerie
   - secret              { secret, total }             un des 7 secrets trouvé
   - son                 { etat }                      son activé / coupé
   - duree-visite        { duree, site }               temps total sur la page (tranche), quand on quitte
   - sans-3d                                           WebGL indisponible sur l'appareil */
import { on } from '../core/events';
import { ui } from '../core/state';
import { D } from '../data/fiches';

import { track, bucket, initUmami, umamiActive } from './umami';

export function initAnalytics(): void {
  if (!umamiActive) return;
  initUmami('3d', (): Record<string, string> => (ui.open ? { fiche: D[ui.cur].id } : {}));

  on('enter', () => track('entree-galerie', { appareil: ui.mob ? 'telephone' : 'ordinateur' }));
  on('fiche:open', d => track('fiche', { fiche: d.id, source: d.source }));
  on('fiche:close', d => { if (d.secondes >= 3) track('temps-fiche', { fiche: d.id, duree: bucket(d.secondes) }); });
  on('tour:start', () => track('visite-guidee', { etat: 'debut' }));
  on('tour:end', d => track('visite-guidee', { etat: d.complete ? 'terminee' : 'arretee' }));
  on('simple:open', d => track('mode-simple', { depuis: d.depuis }));
  on('secret', d => track('secret', { secret: d.id, total: d.total }));
  on('sound', d => track('son', { etat: d.on ? 'active' : 'coupe' }));
  on('webgl:indisponible', () => track('sans-3d'));
}
