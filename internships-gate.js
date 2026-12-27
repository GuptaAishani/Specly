import './site.js';
import {gate} from './gate.js';
// The list only loads after the gate opens.
if(await gate(document.querySelector('#gate'))){document.querySelector('#main').hidden=false;await import('./internships.js')}
