/* Export de référence pour Blender : ouvre la galerie avec ?export (en local, npm run dev)
   → télécharge « reference-galerie.glb », une collection par pièce remplaçable, aux bonnes positions.
   À importer dans Blender comme point de départ (mêmes dimensions, mêmes emplacements). */
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { PART_NAMES, partObjects } from './parts';

export async function exportReference(scene: T.Scene): Promise<void> {
  scene.updateMatrixWorld(true);
  const root = new T.Scene();
  for (const name of PART_NAMES) {
    const grp = new T.Group(); grp.name = name;
    partObjects(name).forEach((o, i) => {
      const c = o.clone(true);
      const drop: T.Object3D[] = []; c.traverse(x => { if ((x as T.Sprite).isSprite || (x as T.Light).isLight) drop.push(x); });
      drop.forEach(x => x.removeFromParent());
      o.matrixWorld.decompose(c.position, c.quaternion, c.scale);
      c.name = `${name}_${String(i + 1).padStart(2, '0')}`;
      grp.add(c);
    });
    root.add(grp);
  }
  // repères : les lumières de la scène (à recréer dans Blender pour la cuisson)
  const lights = new T.Group(); lights.name = 'reperes_lumieres';
  scene.traverse(o => {
    const l = o as T.Light & { isPointLight?: boolean; isSpotLight?: boolean };
    if (!(l.isPointLight || l.isSpotLight)) return;
    const e = new T.Object3D(); e.name = `${l.isSpotLight ? 'spot' : 'point'}_${l.userData.baked ? 'fixe' : 'dynamique'}_${lights.children.length + 1}`;
    e.position.setFromMatrixPosition(l.matrixWorld); lights.add(e);
  });
  root.add(lights);
  const glb = await new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: false }) as ArrayBuffer;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([glb], { type: 'model/gltf-binary' })); a.download = 'reference-galerie.glb'; a.click();
  console.info('[export] reference-galerie.glb téléchargé');
}
