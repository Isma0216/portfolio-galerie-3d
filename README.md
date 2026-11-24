# Portfolio « Galerie 3D » — Ismaël Zerouali

Galerie d'art 3D noir et or : rideau, couloir de musée sous un ciel étoilé, une œuvre par projet, des aliens visiteurs.
Vite 8 + TypeScript strict + Three.js r187.

## Commandes (WSL Ubuntu)

```bash
npm install          # installe les dépendances
npm run dev          # serveur de développement : http://localhost:5173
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
| Le texte d'une fiche, une vidéo, un lien | `src/data/fiches.ts` |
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
