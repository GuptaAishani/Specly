import './site.js';
import {flight} from './flight.js';
import {samples,sampleDiagram} from './sample-engine.js';
// Old links and sign-in emails that land here still work.
if(/sample=|access_token|code=|type=recovery/.test(location.search+location.hash))location.replace((/sample=/.test(location.search)?'./projects.html':'./login.html')+location.search+location.hash);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
flight($('#flight'));
$$('[data-diagram]').forEach(e=>e.innerHTML=sampleDiagram(+e.dataset.diagram,samples[+e.dataset.diagram].design));
const cl=x=>Math.min(1,Math.max(0,x)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const doors=$$('.door'),rows=$$('.wall p'),fan=$('.fan');
function onScroll(){const H=innerHeight;
  for(const d of doors){const b=d.getBoundingClientRect(),i=+d.dataset.n;d.style.setProperty('--o',still?1:cl((H*.86-b.top)/(H*.5)-i*.07-Math.max(0,b.left-innerWidth*.6)/innerWidth*.9).toFixed(3))}
  for(const r of rows){const b=r.getBoundingClientRect();r.style.setProperty('--x',((b.top-H)/(H+b.height)*+r.dataset.v).toFixed(3))}
  if(fan){const b=fan.getBoundingClientRect();fan.style.setProperty('--s',still?1:cl((H*.95-b.top)/(H*.6)).toFixed(3))}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);$('.corridor')?.addEventListener('scroll',onScroll,{passive:true});onScroll();
