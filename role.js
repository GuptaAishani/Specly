import {projectTabs} from './site.js';
import {roles} from './roles-data.js';
import {places,sampleNames} from './tours-data.js';
import {own} from './ideas-data.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const q=new URLSearchParams(location.search.slice(1)||location.hash.slice(1)),key=q.get('r'),R=Object.hasOwn(roles,key||'')?roles[key]:null,co=places.find(p=>p.id===q.get('c')),job=(q.get('t')||'').slice(0,140),at=(q.get('at')||'').slice(0,80);
const idea=([title,what,tools,say],tag)=>`<article class="idea"><span class="ideatag">${tag}</span><h3>${title}</h3><p>${what}</p><dl><dt>Tools</dt><dd>${tools}</dd><dt>What you can say</dt><dd>“${say}”</dd></dl></article>`;
const main=document.querySelector('#main');
if(R){
  document.title=`${R.name} projects | guppyfish`;
  main.innerHTML=`${projectTabs('role')}<section class="cohead"><h1>${job?'Stand out for this role':R.name}</h1><p>${job?`<strong>${esc(job)}</strong>${at?`, ${esc(at)}`:''}. Pick one of these, finish it, and put it at the top of your resume.`:'Pick one, finish it, and put it at the top of your resume.'}</p>${job?'<div class="herobtns"><a class="button big" href="./internships.html">Back to internships</a></div>':''}</section>
  <div class="ideas${co?"":" three"}">${co?idea(own[co.id],`Inspired by ${co.name}`):''}${R.ideas.map(x=>idea(x,`Good for ${R.name.toLowerCase().replace(/\brf\b/,'RF').replace(/\bgnc\b/,'GNC').replace(/\bit\b/,'IT').replace('earth','Earth')}`)).join('')}</div>
  <a class="trynow" href="./projects.html?sample=${R.sample}"><strong>Try one right now, free</strong><span>${sampleNames[R.sample]}. Move the sliders and test it.</span></a>${co?`<p class="nextco"><a href="./company.html?c=${co.id}">More about ${co.name}</a><a href="./role.html">All roles</a></p>`:'<p class="nextco"><a href="./role.html">All roles</a><a href="./internships.html">See internships</a></p>'}`;
}else main.innerHTML=`${projectTabs('role')}<section class="cohead"><h1>Projects by role</h1><p>What kind of work do you want to do? Get three projects that help you stand out for it.</p></section><section class="rolelist">${Object.entries(roles).map(([k,r])=>`<a href="./role.html?r=${k}"><strong>${r.name}</strong><span>${r.ideas.map(i=>i[0]).join(', ')}</span></a>`).join('')}</section>`;
