/* ============================================================
   Rendu des sections du site 2D à partir des données communes (data/profil.ts, data/projets.ts).
   Exécuté au build ET en dev par le plugin « contenu-commun » de vite.config.ts :
   les commentaires <!--iz:xxx--> de index.html sont remplacés par ce HTML.
   La page reste du HTML statique (bon pour le SEO et l'affichage immédiat).
   ============================================================ */
import { PROFIL } from '../data/profil';
import { COMMANDES, CREATIONS, esc } from '../data/projets';
import { D } from '../data/fiches';

const tags = (t: string[]) => `<div class="tags">${t.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;

function commandes(): string {
  return COMMANDES.map((c, i) => {
    const n = String(i + 1).padStart(2, '0');
    return `
    <article data-page-src="${c.page}" class="project" style="--accent:${c.accent}" data-accent="${c.accent}">
      <div class="p-info" data-reveal>
        <div class="p-index"><span class="bar"></span>N° ${n} <span class="p-type">${esc(c.type)}</span></div>
        <h3 style="view-transition-name:t-${c.id}">${esc(c.nom)}</h3>
        <p class="desc">${esc(c.description)}</p>
        ${tags(c.tags)}
        <a class="visit" href="${c.url}" target="_blank" rel="noopener">Voir le site <span class="arw">↗</span></a>
        <a class="visit visit-case" href="${c.etude}">Étude de cas <span class="arw">→</span></a>${c.note ? `\n        <div class="p-note">${esc(c.note)}</div>` : ''}
      </div>
      <a class="plate" data-reveal href="${c.url}" target="_blank" rel="noopener" aria-label="Ouvrir le site ${esc(c.nom)} (nouvel onglet)"><span class="cta3d" aria-hidden="true">Visiter le site ↗</span>
        <div class="chrome"><i></i><i></i><i></i><span class="url">${c.domaine}</span><span class="go" aria-hidden="true">Visiter ↗</span></div>
        <div class="shot">
          <div class="fallback"><span class="fw">${esc(c.nom)}</span><span class="fs">${esc(c.sousTitre)}</span></div>
          <img class="shot-img" loading="lazy" alt="Aperçu du site ${esc(c.nom)}" data-site="${c.url}" src="${c.apercu}">
        </div>
      </a>
    </article>`;
  }).join('\n');
}

function creations(): string {
  return CREATIONS.map(c => {
    const media = c.enCours
      ? `<div class="voile"><i>Œuvre en cours</i><span>DÉVOILEMENT PROCHAIN</span></div>`
      : c.video
        ? `<video muted loop playsinline preload="none" poster="${c.poster}" aria-label="${esc(c.alt)}"><source src="${c.video}" type="video/mp4"></video>`
        : `<img src="${c.image}" alt="${esc(c.alt)}" loading="lazy">`;
    const lien = c.lien
      ? `<div class="liens"><a class="visit" href="${c.lien.href}"${c.lien.gallery ? ' data-go3d' : ' target="_blank" rel="noopener"'}>${esc(c.lien.label)} <span class="arw">${c.lien.gallery ? '→' : '↗'}</span></a></div>`
      : '';
    return `
      <article class="oeuvre" data-reveal>
        <div class="cadre">${media}</div>
        <div class="cartel iz-cartel"><b>${c.num}</b><strong>${esc(c.nom)}</strong></div>
        <span class="sous">${esc(c.type)}</span>
        <p>${esc(c.accroche)} ${esc(c.description)}</p>
        ${tags(c.tags)}
        ${lien}
      </article>`;
  }).join('');
}

const ICONES: Record<string, string> = {
  sites: '<rect x="5" y="9" width="38" height="28" rx="3"/><path d="M5 16h38M10 12.5h.01M14 12.5h.01M18 12.5h.01M24 22v9M19.5 26.5h9"/><path d="M17 41h14"/>',
  ecommerce: '<path d="M6 9h5l4.5 21h21L41 15H13"/><circle cx="18" cy="38" r="2.5"/><circle cx="33" cy="38" r="2.5"/><path d="M21 22h12"/>',
  automatisation: '<circle cx="14" cy="14" r="5"/><circle cx="34" cy="34" r="5"/><path d="M19 14h9a6 6 0 0 1 6 6v9M29 34h-9a6 6 0 0 1-6-6v-9"/><path d="M31 26l3 3 3-3M17 22l-3-3-3 3"/>',
  'sur-mesure': '<rect x="6" y="8" width="36" height="32" rx="3"/><path d="M6 16h36M17 26l-4 4 4 4M31 26l4 4-4 4M26 24l-4 12"/>',
};

function services(): string {
  return PROFIL.services.map((s, i) => `
      <article class="svc" data-reveal><div class="svc-in">
        <span class="svc-num">${String(i + 1).padStart(2, '0')}</span><svg class="svc-ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[s.id]}</svg>
        <h3>${esc(s.titre)}</h3>
        <p>${esc(s.texte)}</p>
        <ul>${s.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      </div></article>`).join('');
}

function atouts(): string {
  return `<ul class="atouts">${PROFIL.atouts.map(a => `<li>${esc(a)}</li>`).join('')}</ul>`;
}

function competences(): string {
  return `<div class="skills">${PROFIL.outils.map(o => `<span>${esc(o)}</span>`).join('')}</div>`;
}

function parcours(): string {
  return `<ul class="path">${PROFIL.parcours.map(e => `
          <li><span class="yr">${esc(e.quand)}</span><span class="ti">${esc(e.titre)}</span><span class="de">${esc(e.detail)}</span></li>`).join('')}
        </ul>`;
}

function langues(): string {
  return `<div class="skills">${PROFIL.langues.map(([l, n]) => `<span>${esc(l)} · ${esc(n)}</span>`).join('')}</div>`;
}

function contact(): string {
  const C = PROFIL.contact;
  return `<div class="mail-row">
        <a class="mail" href="mailto:${C.mail}">${C.mail}</a>
        <button class="copy-mail" type="button" data-mail="${C.mail}">Copier</button>
        <span class="sr-only" id="copy-status" role="status" aria-live="polite"></span>
      </div>
      <div class="tel-row"><a class="tel" href="tel:${C.telIntl}">${C.tel}</a></div>
      <div class="socials">
        <a href="${C.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
        <a href="${C.malt}" target="_blank" rel="noopener">Malt ↗</a>
        <a href="${C.github}" target="_blank" rel="noopener">GitHub ↗</a>
      </div>`;
}

const ICO_2D = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="13" rx="1.5"/><path d="M8 20.5h8"/></svg>';
const ICO_3D = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M4 7.4 12 12l8-4.6M12 12v9.2"/></svg>';
/** interrupteur 2D | 3D : identique sur les deux sites, l'option active n'est pas un lien */
function bascule(actif: '2d' | '3d'): string {
  const d2 = actif === '2d' ? `<span aria-current="true">${ICO_2D}2D</span>` : `<a href="/" data-go2d aria-label="Passer au site 2D">${ICO_2D}2D</a>`;
  const d3 = actif === '3d' ? `<span aria-current="true">${ICO_3D}3D</span>` : `<a href="/galerie/" data-go3d aria-label="Passer au site en 3D (galerie)">${ICO_3D}3D</a>`;
  return `<div class="iz-bascule" data-actif="${actif}" role="group" aria-label="Version du site">${d2}${d3}</div>`;
}

/** version texte de toute la galerie (lecteurs d'écran, moteurs de recherche) */
function seoGalerie(): string {
  return `<h1>${esc(PROFIL.nom)} — ${esc(PROFIL.titre)} à ${esc(PROFIL.ville)}</h1><p>Portfolio sous forme de galerie 3D. Version texte de toutes les œuvres exposées :</p>`
    + D.map(f => `<section>${f.html.replace(/<p class="eb">[^<]*<\/p>/, '').replace(/<video[^>]*><\/video>|<img[^>]*>/g, '')}</section>`).join('');
}

/** contenu de chaque marqueur <!--iz:nom--> */
export function rendu(): Record<string, string> {
  return {
    entete: `<b>${esc(PROFIL.nom)}</b><span>Développeur web <em>full-stack</em> · ${esc(PROFIL.ville)}</span>`,
    'bascule-2d': bascule('2d'),
    'bascule-3d': bascule('3d'),
    'seo-galerie': seoGalerie(),
    titre: esc(`${PROFIL.titre} · ${PROFIL.specialites}`),
    accroche: esc(PROFIL.accroche),
    pour: esc(PROFIL.pour),
    commandes: commandes(),
    'nb-commandes': String(COMMANDES.length).padStart(2, '0'),
    creations: creations(),
    services: services(),
    atouts: atouts(),
    competences: competences(),
    parcours: parcours(),
    langues: langues(),
    contact: contact(),
    depuis: String(PROFIL.depuis),
  };
}
