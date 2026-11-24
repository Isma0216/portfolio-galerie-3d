# Guide Blender : modèles et éclairage précalculé (lightmaps)

Ce guide explique comment remplacer, pièce par pièce, les objets générés par le code par tes modèles Blender, avec un éclairage cuit (« bake »).
**Tant qu'un modèle n'est pas prêt, la galerie garde automatiquement la version générée par le code.** Tu peux donc avancer une pièce à la fois.

---

## 0. Ce qu'il te faut

- **Blender 4.2 LTS ou plus récent** (Windows, c'est très bien).
- Le projet sous WSL. Depuis Windows, ton dossier est accessible ici :
  `\\wsl$\Ubuntu\home\<ton-utilisateur>\portfolio-galerie-3d`
- Crée un dossier `blender/` à la racine du projet pour tes fichiers `.blend` et tes exports bruts.
  Il est ignoré par Git, car les `.blend` sont lourds : sauvegarde-les ailleurs (cloud, disque externe).

## 1. Point de départ : la scène de référence

Le fichier **`docs/blender/reference-galerie.glb`** contient toutes les pièces remplaçables, **aux bonnes dimensions et aux bonnes positions**, plus des repères (objets vides) à l'emplacement de chaque lumière.

1. Blender → *File › Import › glTF 2.0* → `docs/blender/reference-galerie.glb`.
2. Tu obtiens un objet parent par pièce : `couloir`, `cadres`, `appliques`, `lampes-tableaux`, `chantier`, `fontaine`, `banc`, `pots`, `trophees`, plus `reperes_lumieres`.
3. Crée **une collection Blender par pièce, avec exactement ces noms** (Outliner › clic droit › *New Collection*), et range-y les objets de référence.
4. Modélise ta version dans la collection, par-dessus la référence. Supprime ou masque ensuite les objets de référence.

> Pour régénérer cette référence après un changement dans le code : `npm run dev`, ouvre `http://localhost:5173/?export`, et le fichier se télécharge tout seul.

**Échelle et axes** : 1 unité Blender = 1 mètre. L'export glTF convertit automatiquement les axes (Z vers le haut dans Blender, Y vers le haut dans Three.js) : ne déplace pas l'origine de la scène.

Dimensions du couloir : 48 m de long, 6,40 m de large, 4,40 m de haut. L'entrée est au début du couloir et le mur « En travaux » au fond.

### Ce qui reste généré par le code (ne pas modéliser)

- Les **tableaux animés** (toiles), les **cartels** et la plaque des trophées : leur texte et leurs dessins sont produits par le code.
- Le **mur du fond « En travaux »**, car tes coordonnées sont dans `src/data/contact.ts`.
- Le **tapis** (il change de couleur pendant la disco), l'eau et les jets de la fontaine, le ciel, les logos.
- Les **aliens** : ils sont animés par le code, voir la section 8.

## 2. Matériaux

- Utilise le shader **Principled BSDF** : c'est lui qui est exporté proprement en glTF (couleur, métal, rugosité, normal map).
- L'or : *Base Color* `#D4AF5A`, *Metallic* 1, *Roughness* 0,3 (comme dans le code).
- Textures : 2048 px maximum pour les grandes surfaces, 512 à 1024 px pour les petits objets.

## 3. UV de lightmap (2e jeu d'UV)

Chaque objet qui recevra l'éclairage cuit a besoin d'un **second jeu d'UV**, sans chevauchement, partagé par toute la pièce dans un seul atlas.

1. Sélectionne **tous les objets d'une pièce** (par exemple toute la collection `couloir`).
2. Pour chaque objet : *Object Data Properties* (triangle vert) › *UV Maps* › **+**. Renomme le nouveau jeu en **`Lightmap`**. Le premier jeu (`UVMap`) reste celui des textures.
   Astuce : avec tous les objets sélectionnés, clic droit sur la liste › *Copy to Selected* (ou fais-le objet par objet).
3. Sur chaque objet, clique sur `Lightmap` dans la liste pour le rendre **actif** (sans toucher à l'icône appareil photo, qui doit rester sur `UVMap`).
4. Avec tous les objets sélectionnés, passe en *Edit Mode* (Tab) : les objets sont édités ensemble. Fais `A` pour tout sélectionner.
5. *UV › Smart UV Project* : *Angle Limit* 66°, *Island Margin* **0.02**, *Scale to Bounds* coché. Les îlots de tous les objets sont rangés dans le même carré.
6. Vérifie dans l'*UV Editor* que rien ne se chevauche. Agrandis les grandes surfaces visibles (murs, sol) en les mettant à l'échelle dans l'éditeur UV : elles méritent plus de pixels.

## 4. Lumières pour la cuisson

Dans `reperes_lumieres`, chaque repère indique une lumière de la galerie :
- `point_fixe_xx` : appliques murales (à recréer en **Point**, couleur `#FFC880`, rayon 0,1 m) ;
- `spot_fixe_xx` : spot du mur du fond, de la fontaine, du chantier et des 3 trophées (à recréer en **Spot**, couleur `#FFD892`) ;
- `spot_dynamique_xx` et `point_dynamique_xx` : spots des tableaux, flash du photographe, disco. **Ne les cuis pas** : le code les gère en temps réel.

Règle la puissance (en watts) à l'œil : commence vers 30–60 W pour une applique et 200–500 W pour un spot, puis compare avec la galerie en ligne.
Ajoute un léger éclairage d'ambiance : *World* › couleur `#FFF0D8`, *Strength* 0,1.

## 5. Cuisson (bake) dans Cycles

1. *Render Properties* › *Render Engine* : **Cycles**, *Device* : **GPU Compute** si tu as une carte graphique.
2. Crée l'image de la pièce : *Image Editor* › *New* › nom `couloir-lightmap`, **2048 × 2048** (1024 pour les petites pièces), *Color* noir, **32-bit Float coché** (moins de bandes de couleur).
3. Dans **chaque matériau** de la pièce (*Shader Editor*) :
   - ajoute un nœud **Image Texture** et choisis `couloir-lightmap` ;
   - ajoute un nœud **UV Map** réglé sur `Lightmap` et branche-le sur l'entrée *Vector* de l'Image Texture ;
   - **ne branche pas** l'Image Texture au shader, mais **clique dessus pour qu'il soit le nœud actif** (contour blanc). C'est là que Blender écrit la cuisson.
4. *Render Properties* › *Bake* :
   - *Bake Type* : **Diffuse** ;
   - *Contributions* : **Direct** ✓, **Indirect** ✓, **Color** ✗ (on cuit seulement la lumière, pas la couleur) ;
   - *Output › Margin* : **16 px**, type *Extend* ;
   - *Sampling* : 512 échantillons (1024 pour la version finale).
5. Sélectionne tous les objets de la pièce puis clique **Bake**.
6. Débruitage (conseillé) : *Compositing* › coche *Use Nodes* › *Image* (ta lightmap) → **Denoise** → *Viewer*, puis sauvegarde le résultat.
7. *Image › Save As* : format **WebP** (qualité 90), dans `blender/couloir-lightmap.webp`. PNG fonctionne aussi.

## 6. Export glTF

1. Sélectionne la collection de la pièce (seulement ses objets, sans les repères ni la référence).
2. *File › Export › glTF 2.0* :
   - *Format* : **glTF Binary (.glb)** ;
   - *Include* : **Selected Objects** ✓ (ou *Active Collection*), *Punctual Lights* ✗, *Cameras* ✗ ;
   - *Transform* : **+Y Up** ✓ ;
   - *Data › Mesh* : *Apply Modifiers* ✓, *UVs* ✓, *Normals* ✓ ;
   - *Data › Material* : *Export* ; *Images* : **WebP** ;
   - *Animation* : ✗ ;
   - *Compression* : ✗ (on compresse juste après, en meilleur).
3. Enregistre dans `blender/couloir.glb`.

## 7. Compression et branchement dans la galerie

Dans le terminal WSL, depuis le dossier du projet :

```bash
# Géométrie Meshopt + textures WebP → public/models/couloir.glb
npm run models -- blender/couloir.glb

# Variante textures KTX2 (moins de mémoire graphique, mais il faut installer KTX-Software) :
#   télécharge le fichier « KTX-Software-<version>-Linux-x86_64.deb » de la dernière version sur
#   https://github.com/KhronosGroup/KTX-Software/releases  (4.4.2 au moment d'écrire ce guide), puis :
#   sudo apt install ./KTX-Software-4.4.2-Linux-x86_64.deb
#   ktx --version
npm run models -- blender/couloir.glb --ktx2

# Lightmap : copie-la à côté du modèle
cp blender/couloir-lightmap.webp public/models/
```

Puis déclare la pièce dans **`public/models/manifest.json`** :

```json
{
  "version": 1,
  "bakedLights": false,
  "parts": {
    "couloir": { "file": "couloir.glb", "lightmap": "couloir-lightmap.webp", "lightmapIntensity": 3.14 }
  }
}
```

- `lightmapIntensity` règle la force de l'éclairage cuit. 3,14 (π) correspond à l'échelle de l'éclairage du code ; ajuste à l'œil.
- **`bakedLights: true`** : à activer quand **toutes** les pièces éclairées par les lumières fixes sont cuites (couloir, appliques, fontaine, chantier, trophées). Ces lumières ne sont alors plus calculées en temps réel, ce qui donne un gros gain de performances. Les spots des tableaux, le flash et la disco restent dynamiques.

Ensuite, teste :

```bash
npm run dev            # http://localhost:5173  (ajoute ?perf pour voir les FPS)
```

Si un fichier manque ou contient une erreur, la console affiche « [modèles] … non chargé » et la version générée par le code reste à l'écran.

Noms reconnus dans `parts` : `couloir`, `cadres`, `appliques`, `lampes-tableaux`, `chantier`, `fontaine`, `banc`, `pots`, `trophees`.

## 8. Plus tard : les aliens

Les aliens sont animés par le code (marche, tête, bras, danse). Pour les remplacer sans changer la mise en scène, il faudra un modèle par type, avec des objets nommés exactement :
`corps` (ce qui monte et descend), `tete`, `bras_g` et `bras_d` (pivots à l'épaule), `antenne_g` et `antenne_d`, `yeux` (le dormeur les masque).
On branchera ça dans `src/scene/aliens/alien.ts` quand tes modèles seront prêts. Garde-les légers : 3 000 à 5 000 triangles par alien, une seule texture de 512 px.

## Récapitulatif d'une pièce

1. Collection nommée comme la pièce, modélisée sur la référence.
2. UV `Lightmap` (2e jeu) dans un seul atlas, sans chevauchement.
3. Lumières fixes recréées depuis les repères ; bake *Diffuse*, Direct et Indirect, sans Color.
4. Lightmap sauvée en WebP ; export `.glb` avec +Y Up, sans lumières.
5. `npm run models -- blender/<piece>.glb`, puis copie de la lightmap dans `public/models/`.
6. Ajout dans `manifest.json`, puis test avec `npm run dev`.
