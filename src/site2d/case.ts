// Site 2D — pages « étude de cas » (/projets/…).
import './globals';
import './case.js';
import './shader-images.js';
import { initRideau } from '../transition/rideau';
import { initUmami } from '../analytics/umami';
import { initCursor } from '../ui/cursor';

initRideau();
initUmami('2d');
initCursor(); // même curseur doré que dans la galerie
