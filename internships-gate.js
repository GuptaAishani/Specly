import './site.js';
import {gate} from './gate.js?v=1229c';
// The list only loads after the gate opens.
if(await gate(document.querySelector('#gate'))){document.querySelector('#main').hidden=false;await import('./internships.js?v=1229c')}
