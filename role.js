import {projectTabs} from './site.js';
import {roles} from './roles-data.js?v=1229c';
import {places,sampleNames} from './tours-data.js';
import {own} from './ideas-data.js';
import {isMember,FREE} from './access.js';
// Roles anyone can open. The rest come with full access. To change which are free, edit this list.
const FREE_ROLES=['propulsion','mechanical-structures'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const q=new URLSearchParams(location.search.slice(1)||location.hash.slice(1)),key=q.get('r'),R=Object.hasOwn(roles,key||'')?roles[key]:null,co=places.find(p=>p.id===q.get('c')),job=(q.get('t')||'').slice(0,140),at=(q.get('at')||'').slice(0,80);
const idea=([title,what,tools,say],tag)=>`<article class="idea"><span class="ideatag">${tag}</span><h3>${title}</h3><p>${what}</p><dl><dt>Tools</dt><dd>${tools}</dd><dt>What you can say</dt><dd>“${say}”</dd></dl></article>`;
const main=document.querySelector('#main'),member=await isMember(),open=k=>member||FREE_ROLES.includes(k),count=Object.keys(roles).length;
const lock='<svg class="biglock" viewBox="0 0 12 14" width="44" height="52" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="1" y="6" width="10" height="7.5" rx="1.8" fill="currentColor"/></svg>';
if(R&&!open(key)){
  document.title=`${R.name} projects | guppyfish`;
  main.innerHTML=`${projectTabs('role')}<section class="cohead"><h1>${R.name}</h1><p>Three projects that help you stand out for this kind of work.</p></section><section class="solgate"><img src="./guppy.svg" alt="" width="180" height="110"><h2>This role comes with full access</h2><p>You get project ideas for all ${count} kinds of work, 45 projects you can design and test, and every internship in one place.</p><a class="button primary" href="./commerce.html">Unlock full access</a></section><p class="nextco"><a href="./role.html">See the free roles</a></p>`;
}else if(R){
  document.title=`${R.name} projects | guppyfish`;
  main.innerHTML=`${projectTabs('role')}<section class="cohead"><h1>${job?'Stand out for this role':R.name}</h1><p>${job?`<strong>${esc(job)}</strong>${at?`, ${esc(at)}`:''}. Pick one of these, finish it, and put it at the top of your resume.`:'Pick one, finish it, and put it at the top of your resume.'}</p>${job?'<div class="herobtns"><a class="button big" href="./internships.html">Back to internships</a></div>':''}</section>
  <div class="ideas${co&&(member||FREE.includes(co.id))?"":" three"}">${co&&(member||FREE.includes(co.id))?idea(own[co.id],`Inspired by ${co.name}`):''}${R.ideas.map(x=>idea(x,`Good for ${R.name.toLowerCase().replace(/\brf\b/,'RF').replace(/\bgnc\b/,'GNC').replace(/\bit\b/,'IT').replace('earth','Earth')}`)).join('')}</div>
  <a class="trynow" href="./projects.html?sample=${R.sample}"><strong>Try one right now, free</strong><span>${sampleNames[R.sample]}. Move the sliders and test it.</span></a>${co?`<p class="nextco"><a href="./company.html?c=${co.id}">More about ${co.name}</a><a href="./role.html">All roles</a></p>`:'<p class="nextco"><a href="./role.html">All roles</a><a href="./internships.html">See internships</a></p>'}`;
}else{
  const E=Object.entries(roles),row=([k,r])=>`<a href="./role.html?r=${k}"><strong>${r.name}</strong><span>${r.ideas.map(i=>i[0]).join(', ')}</span></a>`,free=E.filter(([k])=>open(k)),shut=E.filter(([k])=>!open(k));
  main.innerHTML=`${projectTabs('role')}<section class="cohead"><h1>Projects by role</h1><p>What kind of work do you want to do? Get three projects that help you stand out for it.${shut.length?` ${free.length===2?'Two':free.length} are open to try.`:''}</p></section><section class="rolelist">${free.map(row).join('')}</section>${shut.length?`<section class="roleshut"><div aria-hidden="true">${shut.map(([,r],i)=>`<p><strong>${r.name}</strong><i style="width:${62+(i*37)%34}%"></i></p>`).join('')}</div><div class="rolelock">${lock}<h2>${shut.length} more roles are locked</h2><p>Three project ideas for each one.</p><a class="button big" href="./commerce.html">Unlock full access</a></div></section>`:''}`}
