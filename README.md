# Portfolio — Ismaël Zerouali (site 2D + galerie 3D)

Deux sites réunis, avec un passage par rideau de théâtre entre les deux :

| Adresse | Contenu | Code |
|---|---|---|
| `/` | site 2D (accueil : projets, services, à propos, contact) | `index.html`, `src/site2d/` |
| `/projets/…` | études de cas du site 2D | `projets/*.html`, `src/site2d/case.ts` |
| `/galerie/` | galerie d'art 3D noir et or | `galerie/index.html`, `src/` (hors `site2d/`) |

- 2D → 3D : bouton doré « Site en 3D » dans le header fixe → le rideau descend, la galerie se charge et s'ouvre seule.
- 3D → 2D : bouton « Site 2D » (en-tête de la galerie, et lien sur le rideau) → le rideau descend puis se lève sur le site 2D.
- Code de la transition : `src/transition/rideau.ts` + `rideau.css` ; `public/early.js` pose le rideau avant le premier affichage.

Vite 8 + TypeScript strict + Three.js r187 (partagé par les deux sites, téléchargé une seule fois), GSAP + Lenis (site 2D).

## Commandes (WSL Ubuntu)

```bash
npm install          # installe les dépendances
npm run dev          # serveur de développement : http://localhost:5173 (2D) et /galerie/ (3D)
npm run build        # vérifie les types puis compile dans dist/
npm run preview      # sert dist/ : http://localhost:4173
npm run models -- blender/piece.glb   # compresse un modèle Blender → public/models/
```

Pour tester sur ton téléphone pendant `npm run dev`, voir `docs/DEPLOIEMENT.md` (§ « Tester sur téléphone »).

Paramètres d'adresse utiles :
- `?perf` : FPS, temps par image, appels de dessin, lumières, définition ;
- `?full` : désactive les optimisations, pour comparer ;
- `?export` : télécharge la scène de référence pour Blender.

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Le texte du site 2D (accueil) | `index.html` |
| Une étude de cas du site 2D | `projets/*.html` |
| Le style du site 2D | `src/site2d/site.css` |
| Le bouton doré, le rideau de passage | `src/transition/rideau.css` / `rideau.ts` |
| Le texte d'une fiche de la galerie, une vidéo, un lien | `src/data/fiches.ts` |
| Le lien du CV (déposer le PDF dans `public/cv/`) | `src/data/site.ts` |
| Les coordonnées du mur « En travaux » | `src/data/contact.ts` |
| Les logos et écritures aux murs | `src/data/refs.ts` |
| Les phrases des aliens | `src/data/phrases.ts` |
| Les secrets du compteur | `src/data/secrets.ts` |
| Les couleurs, la mise en page | `src/styles/main.css` |
| Les réglages de performance | `src/config.ts` (`QUALITY`) |
| L'URL du site, les statistiques | `.env` |
| Les modèles Blender | `public/models/manifest.json` + `docs/BLENDER.md` |

## Organisation

```
src/
  main.ts            entrée légère : interface + rideau, puis chargement différé de la 3D
  config.ts          dimensions, détection mobile, réglages de qualité
  core/              état partagé + bus d'événements (utilisé par les statistiques)
  data/              contenu : fiches, références, contact, phrases, secrets
  ui/                rideau, panneau, plan, visite guidée, mode simple, secrets, curseur
  scene/             couloir, ciel, tableaux, lampes, chantier, plantes, aliens, fontaine, banc, effets
    legacy-lighting  éclairage identique au prototype r128
    optimize         fusion des objets fixes, réserve de lumières, définition adaptative
    assets / parts   modèles Blender (glTF) avec repli sur les objets générés par le code
  audio/             son d'ambiance synthétisé (Web Audio, sans musique)
  nav/               caméra, molette, tactile, sélection des œuvres
  analytics/         statistiques Umami (sans cookie)
docs/
  BRIEF.md           brief d'origine
  BLENDER.md         guide pas à pas : modèles, lightmaps, export
  DEPLOIEMENT.md     Netlify, nom de domaine, statistiques
  blender/reference-galerie.glb   scène de référence à importer dans Blender
```
