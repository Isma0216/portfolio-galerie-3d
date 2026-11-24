/* Chargement des modèles Blender (glTF compressé) avec éclairage précalculé (étape 4).
   - public/models/manifest.json liste les pièces disponibles. Vide = tout reste généré par le code.
   - Chaque pièce : un .glb (Meshopt ou Draco, textures KTX2/WebP/PNG) + éventuellement une lightmap (UV 2).
   - Si un fichier manque ou échoue, la pièce générée par le code reste affichée (secours).
   Les chargeurs (GLTF, Draco, KTX2, Meshopt) ne sont téléchargés que si le manifeste déclare au moins une pièce. */
import * as T from 'three';
import { partObjects, PART_NAMES, type PartName } from './parts';

export interface PartEntry {
  /** fichier .glb dans public/models/ */
  file: string;
  /** lightmap (atlas sur le 2e jeu d'UV) : .ktx2, .webp ou .png ; facultatif */
  lightmap?: string;
  /** intensité de la lightmap (π ≈ 3.14 donne la même échelle que l'ancien éclairage du prototype) */
  lightmapIntensity?: number;
}
export interface Manifest {
  version: number;
  /** true : les lumières fixes (appliques, spots des trophées, du fond, de la fontaine, du chantier) sont déjà
   *  cuites dans les lightmaps ; elles ne sont plus calculées en temps réel */
  bakedLights?: boolean;
  parts: Partial<Record<PartName, PartEntry>>;
}

const BASE = import.meta.env.BASE_URL + 'models/';

export async function loadManifest(): Promise<Manifest | null> {
  try {
    const r = await fetch(BASE + 'manifest.json', { cache: 'no-cache' });
    if (!r.ok) return null;
    const m = (await r.json()) as Manifest;
    const keys = Object.keys(m.parts ?? {}).filter(k => (PART_NAMES as readonly string[]).includes(k));
    return keys.length ? m : null;
  } catch { return null; }
}

/** charge les pièces déclarées et remplace les objets du code ; renvoie les pièces réellement remplacées */
export async function loadModels(renderer: T.WebGLRenderer, scene: T.Scene, manifest: Manifest, onProgress: (p: number) => void): Promise<PartName[]> {
  const [{ GLTFLoader }, { DRACOLoader }, { KTX2Loader }, { MeshoptDecoder }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/loaders/DRACOLoader.js'),
    import('three/addons/loaders/KTX2Loader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
  ]);
  // décodeurs Draco et KTX2 : fournis par Three.js et embarqués automatiquement par Vite
  const draco = new DRACOLoader();
  const ktx2 = new KTX2Loader().detectSupport(renderer);
  const gltf = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
  const texLoader = new T.TextureLoader();

  const loadLightmap = async (file: string): Promise<T.Texture> => {
    const t = file.endsWith('.ktx2') ? await ktx2.loadAsync(BASE + file) : await texLoader.loadAsync(BASE + file);
    t.flipY = false; // convention des UV glTF
    t.colorSpace = T.SRGBColorSpace; t.channel = 1; // 2e jeu d'UV (« Lightmap » dans Blender)
    return t;
  };

  const entries = Object.entries(manifest.parts) as [PartName, PartEntry][];
  const done: PartName[] = [];
  let n = 0;
  await Promise.all(entries.map(async ([name, e]) => {
    try {
      const [g, lm] = await Promise.all([gltf.loadAsync(BASE + e.file), e.lightmap ? loadLightmap(e.lightmap) : Promise.resolve(null)]);
      g.scene.traverse(o => {
        const m = o as T.Mesh; if (!m.isMesh) return;
        if (lm && m.geometry.attributes.uv1) {
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach(mat => { const s = mat as T.MeshStandardMaterial; s.lightMap = lm; s.lightMapIntensity = e.lightmapIntensity ?? Math.PI; s.needsUpdate = true; });
        }
      });
      // remplace les objets générés par le code
      partObjects(name).forEach(o => o.removeFromParent());
      g.scene.name = 'modele:' + name;
      scene.add(g.scene);
      done.push(name);
    } catch (err) {
      console.warn(`[modèles] « ${name} » non chargé, la version générée par le code reste affichée`, err);
    } finally { onProgress(++n / entries.length); }
  }));
  draco.dispose(); ktx2.dispose();
  return done;
}
