/* Exécuté dans <head> avant le premier affichage du site 2D (script externe : compatible avec la CSP).
   - classe « webgl » si la 3D est disponible, « js » si la page le demande (data-js) ;
   - arrivée depuis la galerie 3D : le rideau est déjà baissé, il sera levé par le code (transition/rideau.ts). */
(function () {
  var d = document.documentElement, s = document.currentScript;
  if (s && s.hasAttribute('data-js')) d.classList.add('js');
  try { var c = document.createElement('canvas'); if (c.getContext('webgl2') || c.getContext('webgl')) d.classList.add('webgl'); } catch (e) {}
  try { if (sessionStorage.getItem('iz-rideau')) { sessionStorage.removeItem('iz-rideau'); d.classList.add('iz-rideau', 'iz-rideau-bas'); } } catch (e) {}
})();
