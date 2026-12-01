// Remplace les <script> CDN du site 2D (GSAP, ScrollTrigger, SplitText, Lenis) : paquets npm, exposés en global
// car main.js / fx.js / case.js les utilisent via window.gsap, window.Lenis…
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

declare global { interface Window { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger; SplitText: typeof SplitText; Lenis: typeof Lenis } }
Object.assign(window, { gsap, ScrollTrigger, SplitText, Lenis });
gsap.registerPlugin(ScrollTrigger, SplitText);
document.documentElement.classList.add('gsap');
