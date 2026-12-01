// Fiches des œuvres (prototype index.html l. 203–236).
// Les 7 premières sont les œuvres du menu ; les suivantes sont les références cachées.
// `html` est injecté tel quel dans le panneau et dans le mode simple.
// Les 7 œuvres sont construites à partir de data/profil.ts et data/projets.ts (contenu commun avec le site 2D).
import { SITE } from './site';
import { PROFIL } from './profil';
import { COMMANDES, CREATIONS, esc } from './projets';

export interface Fiche {
  num: string;
  name: string;
  sub?: string;
  html: string;
  /** identifiant court pour les statistiques */
  id: string;
}

/** nombre d'œuvres du menu (les suivantes sont les références) */
export const NMAIN = 7;

const tags = (t: string[]) => t.map(x => `<span class="tag">${esc(x)}</span>`).join('');
const C = PROFIL.contact;
const cr = (id: string) => CREATIONS.find(c => c.id === id)!;

/** fiche d'une création (N° 02 à 05) */
function creation(id: string, sub: string, eb: string, extra = ''): Fiche {
  const c = cr(id);
  const media = c.enCours
    ? `<div class="shot veil"><div><i>Œuvre en cours</i><span>DÉVOILEMENT PROCHAIN</span></div></div>`
    : c.video
      ? `<div class="shot vid"><video src="${c.video}" poster="${c.poster}" muted loop playsinline autoplay preload="none" aria-label="${esc(c.alt)}"></video></div>`
      : `<div class="shot vid"><img src="${c.image}" alt="${esc(c.alt)}" loading="lazy"></div>`;
  const lien = c.lien && !c.lien.gallery ? `<a class="btn${id === 'pointeo' ? ' gold' : ''}" href="${c.lien.href}">${esc(c.lien.label)} ↗</a>` : '';
  return {
    id, num: c.num, name: c.nom === 'La galerie 3D' ? 'Ce portfolio' : c.nom, sub,
    html: `<p class="eb">${c.num} · ${eb}</p><h2>${c.titreHtml}</h2><p class="lead">${esc(c.accroche)}</p>
${media}${extra}
<div class="item">${tags(c.tags)}<p>${esc(c.description)}</p>${lien}</div>`,
  };
}

export const D: Fiche[] = [
{id:'commandes',num:'N° 01',name:'Commandes',sub:'SITES CLIENTS',html:`<p class="eb">N° 01 · SITES CLIENTS</p><h2>Les <em>commandes</em></h2><p class="lead">Des sites réalisés pour de vrais clients, en ligne aujourd'hui.</p>
${COMMANDES.map(c => `<div class="item"><div class="shot vid"><video src="${c.video}" poster="${c.poster}" muted loop playsinline autoplay preload="none" aria-label="Aperçu vidéo du site"></video></div><h3>${c.id === 'imserada' ? 'IMSERADA' : esc(c.nom)}</h3><p>${esc(c.resume)}</p><a href="${c.url.replace(/\/$/, '')}">Visiter le site ↗</a></div>`).join('\n')}`},
creation('pointeo', 'APPLICATION WINDOWS', 'APPLICATION WINDOWS'),
creation('stages', 'APPLICATION WEB', 'APPLICATION WEB', `
<div class="thumbs"><img src="/media/suivistage-comptes-rendus.webp" alt="Liste des comptes rendus avec recherche, tri et statut vu / non vu" loading="lazy"><img src="/media/suivistage-tableau-de-bord.webp" alt="Tableau de bord du professeur : statistiques et accès rapides" loading="lazy"><img src="/media/suivistage-modifier.webp" alt="Vue élève : modifier son compte rendu" loading="lazy"></div>`),
creation('sketchbound', 'ŒUVRE EN COURS', 'JEU VIDÉO'),
creation('portfolio', 'GALERIE 3D', 'GALERIE 3D'),
{id:'parcours',num:'N° 06',name:'Parcours',sub:'FORMATION & OUTILS',html:`<p class="eb">N° 06 · PARCOURS</p><h2>Mon <em>parcours</em></h2><p class="lead">Alternance, freelance, stages et formation.</p>
<ul class="tl">${PROFIL.parcours.map(e => `<li><small>${esc(e.quand)}</small><strong>${esc(e.titre)}</strong><span>${esc(e.detail)}</span></li>`).join('')}</ul>
<div class="item"><h3>Mes outils</h3>${tags(PROFIL.outils)}</div>
<div class="item"><h3>Langues</h3>${tags(PROFIL.langues.map(([l, n]) => `${l} · ${n}`))}</div>`},
{id:'contact',num:'N° 07',name:'Contact',sub:'COORDONNÉES',html:`<p class="eb">N° 07 · CONTACT</p><h2>Travaillons <em>ensemble</em>.</h2><p class="lead">Un site pour votre commerce ou votre association, une automatisation, un outil sur mesure, ou une offre d'alternance : écrivez-moi.</p>
<div class="item"><p>${C.tel}<br>${C.mail}</p><a class="btn gold" href="tel:${C.telIntl}">Appeler</a><a class="btn" href="mailto:${C.mail}">Écrire un e-mail</a><a class="btn" href="${C.github}">GitHub ↗</a><a class="btn" href="${C.malt}">Malt ↗</a><a class="btn" href="${SITE.cv}"${SITE.cv!=='#'?' download':''}>Télécharger le CV</a></div>`},
/* ===== Fiches des références (hors menu) ===== */
{id:'fourche',num:'RÉF.',name:'Fourche de Ganado',html:`<p class="eb">RÉFÉRENCE · JEU VIDÉO</p><h2>Fourche de <em>Ganado</em></h2><p class="lead">Un clin d'œil à Resident Evil 4, un de mes jeux préférés.</p>
<div class="item"><span class="tag">Resident Evil 4</span><span class="tag">Capcom</span><span class="tag">Survival horror</span><span class="tag">2005 · remake 2023</span><p>Dans Resident Evil 4, Leon S. Kennedy débarque dans un village espagnol où les habitants, les Ganados, l'attaquent armés de fourches, de faux et de torches. Cette fourche accrochée au mur est mon petit hommage à ce jeu culte.</p></div>`},
{id:'hache',num:'RÉF.',name:'Hache de Lee Everett',html:`<p class="eb">RÉFÉRENCE · JEU VIDÉO</p><h2>Hache de <em>Lee Everett</em></h2><p class="lead">Un hommage à The Walking Dead : Saison 1 de Telltale, un autre de mes jeux préférés.</p>
<div class="item"><span class="tag">The Walking Dead : Saison 1</span><span class="tag">Telltale Games</span><span class="tag">Aventure narrative</span><span class="tag">2012</span><p>La hache que tient Lee Everett sur la jaquette du jeu. Une histoire où chaque choix compte, portée par le lien entre Lee et Clementine.</p></div>`}
,
{id:'etoile',num:'RÉF.',name:'Étoile des Joestar',html:`<p class="eb">RÉFÉRENCE · MANGA & ANIME</p><h2>Étoile des <em>Joestar</em></h2><p class="lead">Un clin d'œil à JoJo's Bizarre Adventure, accroché dès l'entrée de la galerie.</p>
<div class="item"><span class="tag">JoJo's Bizarre Adventure</span><span class="tag">Hirohiko Araki</span><span class="tag">Manga · Anime</span><p>Dans JoJo's Bizarre Adventure, chaque héros de la lignée des Joestar porte une tache de naissance en forme d'étoile, près de la nuque. Une étoile qui se transmet de génération en génération, comme un héritage.</p></div>`}
];
