// What people without full access see above the lock: three real open roles, exactly as members see them.
import {places} from './tours-data.js';
import {roles,roleFor} from './roles-data.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\//.test(u||'')?esc(u):'#';
const initials=c=>{const w=c.replace(/[^A-Za-z0-9 ]/g,'').split(' ').filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:c.slice(0,2)).toUpperCase()};
// Newest US roles with pay listed, one per company, companies from the tour street first.
export function choose(L){const known=new Set(places.map(p=>p.name)),grad=/ph\.?d|master|graduate/i,good=L.filter(j=>j.in_us&&j.pay&&j.term&&!grad.test(j.title+(j.notes||[]).join())&&/engineer|propulsion|structur|manufactur|avionics|software|test|design/i.test(j.title));
  const score=j=>(known.has(j.company)?2:0)+(/propulsion|structur|mechanical|avionics|thermal|manufactur/i.test(j.title)?1:0),out=[],seen=new Set(),kinds=new Set();
  const S=[...good].sort((a,b)=>score(b)-score(a)||(b.posted||'').localeCompare(a.posted||''));
  for(const strict of[true,false])for(const j of S){if(out.length===3)break;const k=roleFor(j);if(seen.has(j.company)||strict&&kinds.has(k))continue;seen.add(j.company);kinds.add(k);out.push(j)}return out}
export async function teaser(el){
  const d=await fetch('./internships.json').then(r=>r.json()),L=d.internships,three=choose(L);if(!three.length)return;let pick=0;
  const left=(L.length-3).toLocaleString(),firms=new Set(L.map(j=>j.company)).size;
  el.innerHTML=`<section class="cohead"><h1>Aerospace internships</h1><p>${L.length.toLocaleString()} roles from ${firms} employers in one place. Full access opens them all. Here are three to look at first.</p><p class="tnote">With a free account you get <a href="./tours.html">5 company tours</a> and 3 projects.</p></section>
  <div class="jobwrap"><section id="three" aria-label="Three open roles"></section><aside id="threeinfo" aria-live="polite"></aside></div>
  <p class="credit">Listings come from <a href="https://spacejobs.now" target="_blank" rel="noopener">SpaceJobs.Now</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>). Check the company’s own posting before you apply.</p>
  <div class="fadeaway" aria-hidden="true">${[62,48,70].map((w,i)=>`<div class="ghost"><i></i><b style="width:${w}%"></b><s style="width:${w-20}%"></s></div>`).join('')}<strong>${left} more roles</strong></div>`;
  const draw=()=>{el.querySelector('#three').innerHTML=three.map((j,i)=>`<button type="button" class="job" data-three="${i}" aria-current="${i===pick}"><span class="mark" aria-hidden="true">${esc(initials(j.company))}</span><strong>${esc(j.title)}</strong><span class="when"></span><span class="who">${esc(j.company)}</span><span class="meta">${esc([j.location,j.term,j.pay].filter(Boolean).join(' · '))}</span></button>`).join('');
    const j=three[pick],R=roles[roleFor(j)];el.querySelector('#threeinfo').innerHTML=`<h2>${esc(j.title)}</h2><p class="who">${esc(j.company)}</p><dl class="facts">${[['Where',j.location],['When',j.term],['Pay',j.pay],['Type of work',R.name]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><section class="standout"><h3>Projects to stand out for this role</h3><ol>${R.ideas.slice(0,2).map(i=>`<li><strong>${i[0]}</strong>${i[1]}</li>`).join('')}</ol></section><p class="posting"><a href="${safe(j.url)}" target="_blank" rel="noopener">See this posting</a></p>`};
  draw();el.addEventListener('click',e=>{const b=e.target.closest('[data-three]');if(!b)return;pick=+b.dataset.three;draw();el.querySelector(`[data-three="${pick}"]`).focus({preventScroll:true});if(innerWidth<=900)el.querySelector('#threeinfo').scrollIntoView({block:'nearest',behavior:'smooth'})})}
