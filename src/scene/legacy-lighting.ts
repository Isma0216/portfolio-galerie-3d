/* Compatibilité d'éclairage r128 → r187 (pour garder exactement le rendu du prototype).
   Depuis r155, Three.js utilise des unités de lumière physiques et, depuis r152, gère les couleurs
   en sRGB. Le prototype a été réglé avec l'ancien modèle, donc on le restaure :
   1. ColorManagement désactivé : les couleurs hexadécimales sont utilisées telles quelles (comme r128) ;
   2. atténuation des PointLight / SpotLight = ancienne formule (1 - d/distance)^decay ;
   3. lumières directes et ambiante multipliées par π (ancien « irradiance *= PI »).
   Ainsi, toutes les intensités du prototype restent identiques dans le code. */
import { ColorManagement, ShaderChunk } from 'three';

function replaceOnce(chunk: keyof typeof ShaderChunk, from: string | RegExp, to: string): void {
  const src = ShaderChunk[chunk] as string;
  const out = src.replace(from, to);
  if (out === src) throw new Error(`legacy-lighting : morceau de shader introuvable dans ${String(chunk)}`);
  (ShaderChunk as Record<string, string>)[chunk] = out;
}

let done = false;
export function useLegacyLighting(): void {
  if (done) return; done = true;
  ColorManagement.enabled = false;
  replaceOnce('lights_pars_begin',
    /float getDistanceAttenuation\([^)]*\)\s*\{[\s\S]*?return distanceFalloff;\s*\}/,
    `float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
	return 1.0;
}`);
  replaceOnce('lights_pars_begin', 'vec3 irradiance = ambientLightColor;', 'vec3 irradiance = ambientLightColor * PI;');
  replaceOnce('lights_physical_pars_fragment', 'vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = dotNL * directLight.color * PI;');
}
