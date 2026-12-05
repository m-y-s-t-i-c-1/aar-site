import { initShell, glow, reduce, BASE } from './shell.js';
import { loadSettings, fillContact } from './content.js';

initShell();
glow(document.querySelector('.cta'));
loadSettings().then(fillContact);

/* Particle disintegration: portretul din particule (three.js incarcat doar aici) */
const pp = document.getElementById('pp');
if (pp) import('./fx-particles.js').then(m => m.particlePortrait(pp, `${BASE}img/portrait.jpg`, { reduce })).catch(() => {});
