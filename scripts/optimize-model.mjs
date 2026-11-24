// Compresse un export Blender pour le web : géométrie Meshopt + textures WebP (ou KTX2 si l'outil « ktx » est installé).
// Usage : npm run models -- blender/couloir.glb            → public/models/couloir.glb
//         npm run models -- blender/couloir.glb --ktx2     → textures KTX2 (nécessite KTX-Software)
import { spawnSync } from 'node:child_process';
import { basename } from 'node:path';

const args = process.argv.slice(2);
const input = args.find(a => !a.startsWith('--'));
if (!input) { console.error('Usage : npm run models -- chemin/vers/modele.glb [--ktx2]'); process.exit(1); }
const out = 'public/models/' + basename(input).replace(/\.gltf$/, '.glb');
const tex = args.includes('--ktx2') ? 'ktx2' : 'webp';
const cmd = ['--yes', '@gltf-transform/cli@4', 'optimize', input, out,
  '--compress', 'meshopt', '--texture-compress', tex, '--texture-size', '2048', '--simplify', 'false'];
console.log('npx ' + cmd.join(' '));
const r = spawnSync('npx', cmd, { stdio: 'inherit', shell: process.platform === 'win32' });
if (r.status === 0) console.log(`\n✔ ${out} prêt. Déclare-le dans public/models/manifest.json.`);
process.exit(r.status ?? 1);
