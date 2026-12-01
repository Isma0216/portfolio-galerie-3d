// Site 2D — pages « étude de cas » (/projets/…).
import './fonts.css';
import './site.css';
import './globals';
import './case.js';
import './shader-images.js';
import { initRideau } from '../transition/rideau';
import { initUmami } from '../analytics/umami';

initRideau();
initUmami('2d');
