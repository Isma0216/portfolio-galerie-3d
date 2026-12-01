# Brief — Portfolio « Galerie 3D » d'Ismaël Zerouali

> À coller au début de la nouvelle conversation (ou dans `docs/BRIEF.md` pour Claude Code).
> Le prototype complet et fonctionnel est fourni dans le zip : `index.html` + `media/` + `logos/`.
> Objectif : transformer ce prototype (un seul fichier HTML de 940 lignes) en vrai projet maintenable et déployable, **sans perdre aucune fonctionnalité ni le rendu**.

## 1. Le concept

Portfolio en **galerie d'art 3D**, noir et or. Le visiteur arrive devant un **rideau** avec mon nom, entre, puis parcourt un **couloir de musée** sous un **ciel de nuit étoilé**. Chaque projet est un **tableau** sur un mur. Un clic ouvre une **fiche** (panneau). Des **aliens** (jamais d'humains) visitent la galerie.

- Couleurs : noir `#0B0A08`, or `#D4AF5A`, ivoire `#EEE7D8`, gris `#A39A8A`.
- Polices : Cormorant Garamond (titres) + Inter (texte), via Google Fonts.
- Langue du site : français.

## 2. Contenu

| N° | Œuvre | Contenu de la fiche |
|---|---|---|
| 01 | Les commandes | Impact Académie 92, Châtillon Boxing Club, IMSERADA (vidéo + lien chacun) |
| 02 | Pointeo | Appli Windows, vidéo `media/pointeo.mp4`, bouton vers `github.com/Isma0216/Pointeo-releases` (le code source est privé) |
| 03 | Gestion de stages | App **PHP / MySQL**, 3 rôles. Vidéo + 3 miniatures. Lien : `github.com/Isma0216/Application-Web-Gestion-De-Stages` |
| 04 | Sketchbound | Cadre voilé « Œuvre en cours ». Une démo jouable (build Phaser) sera ajoutée plus tard |
| 05 | Ce portfolio | Three.js, WebGL, JS, HTML/CSS, responsive |
| 06 | Parcours | Alternance Studio Mistigri (en cours) · ESGI Ingénierie du web (2026–) · Stage Mistigri SARL · Stage C-SRD · BTS SIO SLAM Lycée Paul Lapie (2023–2026). Outils. |
| 07 | Contact | Mur du fond « EN TRAVAUX » : 06 41 88 14 27 · ismael.zerouali06@gmail.com |

**Références cachées** (hors menu, fiches à part) : Fourche de Ganado (Resident Evil 4), Hache de Lee Everett (The Walking Dead S1, Telltale), Étoile des Joestar (JoJo). Logos au mur : IMSERADA, Châtillon Boxing Club, Impact Académie 92, ESGI. Code Konami écrit en petit, en blanc, sur le mur gauche.

## 3. Fonctionnalités à conserver

**Chargement et performances**
- Rideau en **HTML/CSS pur**, affiché instantanément. La 3D se charge **après** le premier affichage, par étapes, avec une barre de progression. Rien n'est rendu en continu derrière le rideau.
- Réglages allégés sur téléphone (pixel ratio, pas d'anticrénelage, moins de particules, pas de vraies lumières sur les appliques).

**Navigation**
- PC : molette vers le haut = avancer. La souris fait tourner la tête (±70°, pas de demi-tour), avec un retard doux. Ralenti + léger zoom + vignette près des œuvres. La caméra regarde seule les œuvres en passant.
- Téléphone : glisser ↕ = avancer (avec élan), glisser ↔ = regarder (sans retard). Barre ‹ « N° xx · Nom — Voir » › + bouton ☰ **Plan** pour aller directement à une œuvre.
- Fiches : bouton doré « ← Retour à la galerie » (sticky), fermeture par clic à côté, Échap, ou glissement vers le bas sur téléphone.
- Menu du bas (PC), **visite guidée** automatique (8 s par œuvre), **mode simple** (page classique sans 3D, rendu et son en pause), accessible aussi depuis le rideau.

**Vie de la scène**
- Murs texturés (lambris + damassé), tapis doré, plantes, fontaine avec statue d'alien dorée, banc avec alien endormi (yeux fermés, se réveille et te regarde au clic).
- Ciel : lune, planète à anneaux, OVNI, petit OVNI, fusée, satellite, étoiles filantes.
- Aliens visiteurs qui se promènent et regardent les œuvres ; alien en armure avec détecteur de puissance (9 001) ; basketteur en maillot violet et or n° 24 ; photographe au **flash faible** (aucun flash si « réduire les animations ») qui photographie parfois le visiteur ; 3 aliens ouvriers casqués devant l'affiche.
- **Aliens qui parlent** : bulle au clic, phrases par type (avec indices pour les secrets).

**Son** (coupé par défaut, bouton haut-parleur, **jamais de musique**)
- Tout est synthétisé en Web Audio : souffle de salle, eau de la fontaine, pas, conversations d'aliens, bips, appareil photo.
- **Retirés à ma demande** : le vaisseau qui passe et l'accélération (trop désagréables).

**Easter eggs et secrets**
- 5 clics sur la lune → missile, explosion, caméra qui tremble, cratère.
- Code Konami (ou 3 taps sur l'OVNI) → discothèque 12 s, néons vert et rose, confettis, aliens qui dansent, sons **désordonnés** (lasers, explosions, décharges, distorsion, impacts métalliques, fusée). Les aliens reprennent leur pose ensuite.
- Compteur « ★ x / 7 » (lune, disco, dormeur, parler à un alien, fourche, hache, étoile), sauvegardé en localStorage.

**Divers** : curseur façon Pointeo sur PC, SEO (meta, Open Graph, JSON-LD Person, version texte cachée de tout le contenu), accessibilité (boutons réels, aria, `prefers-reduced-motion`).

## 4. Où se trouve quoi dans `index.html` (numéros de ligne)

| Lignes | Contenu |
|---|---|
| 14–152 | CSS complet |
| 155–170 | Version texte pour le SEO (`<main id="contenu" class="sr">`) |
| 172 | Rideau HTML |
| 191 | Mode simple (conteneur) |
| 203–235 | Données des fiches `D` (7 œuvres + `D.push` des 3 références, l. 228) |
| 237–260 | Panneau des fiches, menu, plan |
| 262 | Visite guidée |
| 269 | Compteur de secrets |
| 282 | Mode simple (logique) |
| 294 | Glisser vers le bas pour fermer |
| 302 | Curseur Pointeo |
| 318 | `REFS` : logos et écritures aux murs/au sol (configurable) |
| 326 | Rideau + chargement différé de Three.js |
| 344 | `init()` : début de la scène 3D |
| 364 / 382 / 391 | Murs / tapis / mur du fond « En travaux » (`CONTACT`, l. 392) |
| 413 / 458 | Ciel / tableaux animés |
| 490 / 510 / 539 | Lampes / chantier / plantes |
| 565 / 603 / 631 | Aliens / trophées des références / aliens costumés |
| 657 | Son d'ambiance (Web Audio) |
| 703 / 715 / 733 | Banc / fontaine / photographe |
| 741 | Easter eggs (missile, disco) |
| 826 | Aliens qui parlent |
| 844 | Navigation (caméra, molette, tactile, focus) |
| 896 | Boucle de rendu |

## 5. Ce que je veux pour la vraie version

1. **Projet Vite + JavaScript (ou TypeScript)**, Three.js en dépendance npm (le prototype utilise r128 en CDN ; passer à une version récente et adapter `outputEncoding` → `outputColorSpace`, etc.).
2. **Découper le fichier unique en modules** : `data/` (fiches, REFS, phrases des aliens), `ui/` (rideau, panneau, plan, mode simple, secrets, visite guidée), `scene/` (couloir, ciel, tableaux, aliens, effets), `audio/`, `nav/`.
3. **Mêmes fonctionnalités, même rendu.** Rien ne doit être perdu.
4. **Performances** : fusionner les objets fixes, et plus tard précalculer l'éclairage. Garder le rideau instantané.
5. **Plus tard** : modèles Blender (aliens, objets) en glTF compressé, sans changer la mise en scène.
6. Déploiement : site statique (Netlify, comme mon portfolio actuel `portfolio-ismael-zerouali.netlify.app`).

## 6. Ce qu'il manque encore

- Mon **CV en PDF** (boutons « CV ↓ » et « Télécharger le CV »).
- Le **build jouable de Sketchbound**, plus tard.
- Éventuellement : version anglaise, mode Noël, livre d'or branché sur une petite API NestJS.

## 7. Règles de travail

- Je suis sous **WSL (Ubuntu)**. Toujours me redonner les commandes pour installer, lancer et compiler (`npm install`, `npm run dev`, `npm run build`).
- Indiquer les **numéros de ligne** quand tu fais référence à du code.
- Une étape à la fois, tester avant de passer à la suivante.
- **Vie privée** : ne jamais mettre en ligne de données personnelles de tiers (ex. vraies adresses e-mail) ni d'éléments de mon PC dans les vidéos et captures.
