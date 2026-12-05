import { initShell } from './shell.js';
import { loadSettings, fillContact } from './content.js';

initShell();
loadSettings().then(fillContact);
