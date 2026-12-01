// Fiches des œuvres (prototype index.html l. 203–236).
// Les 7 premières sont les œuvres du menu ; les suivantes sont les références cachées.
// `html` est injecté tel quel dans le panneau et dans le mode simple.
import { SITE } from './site';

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

export const D: Fiche[] = [
{id:'commandes',num:'N° 01',name:'Commandes',sub:'SITES CLIENTS',html:`<p class="eb">N° 01 · SITES CLIENTS</p><h2>Les <em>commandes</em></h2><p class="lead">Des sites réalisés pour de vrais clients, en ligne aujourd'hui.</p>
<div class="item"><div class="shot vid"><video src="/media/impact-academie-92.mp4" poster="/media/impact-academie-92.webp" muted loop playsinline autoplay preload="none" aria-label="Aperçu vidéo du site"></video></div><h3>Impact Académie 92</h3><p>Association sportive et humanitaire : planning de la semaine, tarifs, portraits des coachs. Recette visuelle avec Playwright.</p><a href="https://impact-academie92.fr">Visiter le site ↗</a></div>
<div class="item"><div class="shot vid"><video src="/media/acsc92.mp4" poster="/media/acsc92.webp" muted loop playsinline autoplay preload="none" aria-label="Aperçu vidéo du site"></video></div><h3>Châtillon Boxing Club</h3><p>Refonte complète au thème sombre : disciplines, coachs, tarifs. Déployé sur un hébergement OVH.</p><a href="https://chatillon-boxing-club.fr">Visiter le site ↗</a></div>
<div class="item"><div class="shot vid"><video src="/media/imserada.mp4" poster="/media/imserada.webp" muted loop playsinline autoplay preload="none" aria-label="Aperçu vidéo du site"></video></div><h3>IMSERADA</h3><p>Site de 5 pages pour un cabinet d'intelligence économique sur le corridor Europe–Inde. Mur de logos clients, page RGPD.</p><a href="https://imserada.fr">Visiter le site ↗</a></div>`},
{id:'pointeo',num:'N° 02',name:'Pointeo',sub:'APPLICATION WINDOWS',html:`<p class="eb">N° 02 · APPLICATION WINDOWS</p><h2><em>Pointeo</em></h2><p class="lead">Met le curseur en valeur pendant vos démos et vos cours.</p>
<div class="shot vid"><video src="/media/pointeo.mp4" poster="/media/pointeo.webp" muted loop playsinline autoplay preload="none" aria-label="Démo vidéo de Pointeo"></video></div>
<div class="item"><span class="tag">Effets de clic</span><span class="tag">Anneau qui suit la souris</span><span class="tag">Dessin à l'écran</span><span class="tag">Raccourcis clavier</span><p>Version gratuite complète, sans filigrane, et une version Pro en achat unique.</p><a class="btn gold" href="https://github.com/Isma0216/Pointeo-releases">Télécharger ↗</a></div>`},
{id:'stages',num:'N° 03',name:'Gestion de stages',sub:'APPLICATION WEB',html:`<p class="eb">N° 03 · APPLICATION WEB</p><h2>Gestion de <em>stages</em></h2><p class="lead">Une application web pour suivre les stages : les élèves déposent leurs comptes rendus, les professeurs les suivent et les commentent.</p>
<div class="shot vid"><video src="/media/stages.mp4" poster="/media/stages-comptes-rendus.webp" muted loop playsinline autoplay preload="none" aria-label="Démo vidéo de l’application de gestion de stages"></video></div>
<div class="thumbs"><img src="/media/stages-comptes-rendus.webp" alt="Liste des comptes rendus de stage avec commentaires" loading="lazy"><img src="/media/stages-eleves.webp" alt="Page d’accueil après connexion, selon le rôle" loading="lazy"><img src="/media/stages-modifier.webp" alt="Vue élève : modifier son compte rendu" loading="lazy"></div>
<div class="item"><span class="tag">PHP</span><span class="tag">MySQL</span><span class="tag">HTML · CSS</span><span class="tag">3 rôles</span><p>Connexion selon le rôle : l’administrateur gère les comptes, le professeur suit ses élèves et commente leurs comptes rendus, l’élève rédige et modifie les siens. Recherche, filtres et statut « vu / non vu ».</p><a class="btn" href="https://github.com/Isma0216/Application-Web-Gestion-De-Stages">Voir le code sur GitHub ↗</a></div>`},
{id:'sketchbound',num:'N° 04',name:'Sketchbound',sub:'ŒUVRE EN COURS',html:`<p class="eb">N° 04 · JEU VIDÉO</p><h2><em>Sketchbound</em></h2><p class="lead">Un jeu de plateforme de précision où l'on dessine son propre personnage.</p>
<div class="shot veil"><div><i>Œuvre en cours</i><span>DÉVOILEMENT PROCHAIN</span></div></div>
<div class="item"><span class="tag">Phaser</span><span class="tag">TypeScript</span><span class="tag">Support manette</span><p>Une démo jouable arrivera ici, directement dans le navigateur.</p></div>`},
{id:'portfolio',num:'N° 05',name:'Ce portfolio',sub:'GALERIE 3D',html:`<p class="eb">N° 05 · GALERIE 3D</p><h2>Ce <em>portfolio</em></h2><p class="lead">La galerie que vous visitez : un musée en 3D qui se parcourt sur ordinateur comme sur téléphone.</p>
<div class="shot vid"><img src="/media/galerie.webp" alt="La galerie 3D : couloir, fontaine et aliens visiteurs" loading="lazy"></div>
<div class="item"><span class="tag">Three.js</span><span class="tag">WebGL</span><span class="tag">JavaScript</span><span class="tag">HTML · CSS</span><span class="tag">Responsive mobile</span><p>Une galerie à visiter : éclairage, tableaux animés, visiteurs qui se promènent seuls, ciel animé, secrets à trouver. Le rideau s'affiche instantanément pendant que la 3D se charge en arrière-plan, avec des réglages allégés sur téléphone.</p></div>`},
{id:'parcours',num:'N° 06',name:'Parcours',sub:'FORMATION & OUTILS',html:`<p class="eb">N° 06 · PARCOURS</p><h2>Mon <em>parcours</em></h2><p class="lead">Formation, stages et alternance.</p>
<ul class="tl"><li><small>Aujourd'hui · en cours</small><strong>Alternance · Studio Mistigri</strong><span>Développeur web</span></li><li><small>2026 – aujourd'hui</small><strong>ESGI · Ingénierie du web</strong><span>3e année, en alternance</span></li><li><small>Stage</small><strong>Mistigri SARL</strong><span>Développement web</span></li><li><small>Stage</small><strong>C-SRD</strong><span>Livraison du site imserada.fr</span></li><li><small>2024 – 2026</small><strong>BTS SIO option SLAM</strong><span>Lycée Paul Lapie, Courbevoie</span></li></ul>
<div class="item"><h3>Mes outils</h3><span class="tag">Angular</span><span class="tag">HTML · CSS · JS</span><span class="tag">NestJS</span><span class="tag">Node.js</span><span class="tag">PHP</span><span class="tag">Python</span><span class="tag">MySQL</span><span class="tag">Docker</span><span class="tag">Git</span><span class="tag">Linux</span><span class="tag">Playwright</span><span class="tag">Figma</span></div>`},
{id:'contact',num:'N° 07',name:'Contact',sub:'COORDONNÉES',html:`<p class="eb">N° 07 · CONTACT</p><h2>Travaillons <em>ensemble</em>.</h2><p class="lead">Un site pour votre commerce ou votre association, ou une offre d'alternance : écrivez-moi.</p>
<div class="item"><p>06 41 88 14 27<br>ismael.zerouali06@gmail.com</p><a class="btn gold" href="tel:+33641881427">Appeler</a><a class="btn" href="mailto:ismael.zerouali06@gmail.com">Écrire un e-mail</a><a class="btn" href="https://github.com/Isma0216">GitHub ↗</a><a class="btn" href="${SITE.cv}"${SITE.cv!=='#'?' download':''}>Télécharger le CV</a></div>`},
/* ===== Fiches des références (hors menu) ===== */
{id:'fourche',num:'RÉF.',name:'Fourche de Ganado',html:`<p class="eb">RÉFÉRENCE · JEU VIDÉO</p><h2>Fourche de <em>Ganado</em></h2><p class="lead">Un clin d'œil à Resident Evil 4, un de mes jeux préférés.</p>
<div class="item"><span class="tag">Resident Evil 4</span><span class="tag">Capcom</span><span class="tag">Survival horror</span><span class="tag">2005 · remake 2023</span><p>Dans Resident Evil 4, Leon S. Kennedy débarque dans un village espagnol où les habitants, les Ganados, l'attaquent armés de fourches, de faux et de torches. Cette fourche accrochée au mur est mon petit hommage à ce jeu culte.</p></div>`},
{id:'hache',num:'RÉF.',name:'Hache de Lee Everett',html:`<p class="eb">RÉFÉRENCE · JEU VIDÉO</p><h2>Hache de <em>Lee Everett</em></h2><p class="lead">Un hommage à The Walking Dead : Saison 1 de Telltale, un autre de mes jeux préférés.</p>
<div class="item"><span class="tag">The Walking Dead : Saison 1</span><span class="tag">Telltale Games</span><span class="tag">Aventure narrative</span><span class="tag">2012</span><p>La hache que tient Lee Everett sur la jaquette du jeu. Une histoire où chaque choix compte, portée par le lien entre Lee et Clementine.</p></div>`}
,
{id:'etoile',num:'RÉF.',name:'Étoile des Joestar',html:`<p class="eb">RÉFÉRENCE · MANGA & ANIME</p><h2>Étoile des <em>Joestar</em></h2><p class="lead">Un clin d'œil à JoJo's Bizarre Adventure, accroché dès l'entrée de la galerie.</p>
<div class="item"><span class="tag">JoJo's Bizarre Adventure</span><span class="tag">Hirohiko Araki</span><span class="tag">Manga · Anime</span><p>Dans JoJo's Bizarre Adventure, chaque héros de la lignée des Joestar porte une tache de naissance en forme d'étoile, près de la nuque. Une étoile qui se transmet de génération en génération, comme un héritage.</p></div>`}
];
