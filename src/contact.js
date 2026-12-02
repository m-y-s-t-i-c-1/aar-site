import './site.css';
import { initShell, glow } from './shell.js';
import { loadSettings, fillContact } from './content.js';

initShell();
glow(document.querySelector('.cta'));
loadSettings().then(fillContact);
