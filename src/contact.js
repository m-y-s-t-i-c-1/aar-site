import { initShell, reduce, BASE } from './shell.js';
import { loadSettings, fillContact } from './content.js';

initShell();
loadSettings().then(fillContact);

/* Particle disintegration (three.js incarcat doar aici) */
const pp = document.getElementById('pp');
if (pp) import('./fx-particles.js').then(m => m.particlePortrait(pp, `${BASE}img/portrait.jpg`, { reduce })).catch(() => {});
