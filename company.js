import {projectTabs} from './site.js';
import {places,kinds,lookFor,sampleNames} from './tours-data.js';
import {FIELDS,fieldOf} from './tours-more.js?v=1229g';
import {roles} from './roles-data.js?v=1229g';
import {own,fits} from './ideas-data.js';
import {isFree,isMember} from './access.js?v=1229g';
// Project ideas are open for the free tour companies. The rest come with full access.
const member=await isMember(),open=id=>member||isFree(id);
const lock='<svg class="namelock" viewBox="0 0 12 14" width="13" height="15" role="img" aria-label="Full access"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="1" y="6" width="10" height="7.5" rx="1.8" fill="currentColor"/></svg>';
const canEmbed=!/claude|usercontent/.test(location.hostname);
const main=document.querySelector('#main'),yt=id=>`https://www.youtube.com/watch?v=${id}`;
const id=new URLSearchParams(location.search).get('c')||location.hash.slice(1),field=fieldOf(id),F=FIELDS[field]||FIELDS.aero,p=F.places.find(x=>x.id===id),aero=F===FIELDS.aero;
const idea=([title,what,tools,say],tag)=>`<article class="idea"><span class="ideatag">${tag}</span><h3>${title}</h3><p>${what}</p><dl><dt>Tools</dt><dd>${tools}</dd><dt>What you can say</dt><dd>“${say}”</dd></dl></article>`;
if(p){
  document.title=`${p.name}: tour and projects | guppyfish`;
  const next=F.places[(F.places.indexOf(p)+1)%F.places.length];
  main.innerHTML=`${projectTabs('company')}<section class="cohead"><h1>${p.name}</h1><p>${p.what}. ${p.where}.${isFree(p.id)?' The walk-through is free.':' The walk-through comes with full access. The video is free.'}</p><div class="herobtns"><a class="button rbf big" href="./tours.html#${p.id}">Walk inside</a><a class="button big" href="#projects">Explore projects</a><a class="button big" href="#tour">Watch the video</a></div></section>
  ${open(p.id)?`<section id="projects"><div class="sectionbar"><h2>Projects that fit</h2><p>Ideas for the kind of work they do. They do not promise a job, but they give you something real to talk about.</p></div><div class="ideas">${aero?idea(own[p.id],`Inspired by ${p.name}`):''}${(aero?fits[p.kind]:roles[p.role].ideas).map(x=>idea(x,`Good for ${p.kind==="nasa"?"NASA":(aero?kinds[p.kind]:roles[p.role].name).toLowerCase().replace(/\bhr\b/,'HR').replace(/\bgnc\b/,'GNC').replace('flight software','controls')}`)).join('')}</div>
  <a class="trynow" href="./projects.html?sample=${p.sample??roles[p.role].sample}"><strong>Try one right now, free</strong><span>${sampleNames[p.sample??roles[p.role].sample]}. Move the sliders and test it.</span></a></section>`:`<section id="projects" class="solgate"><img src="./guppy.svg" alt="" width="180" height="110"><h2>${aero?'Four':'Three'} projects that fit ${p.name}</h2><p>These come with full access, along with the walk-through, 45 projects you can design and test, and every internship in one place.</p><a class="button primary" href="./commerce.html">Unlock full access</a></section>`}
  <section class="cotour" id="tour"><div><h2>The tour</h2><p>${p.note}</p><ul class="films">${p.videos.map(([v,t])=>`<li><a href="${yt(v)}" target="_blank" rel="noopener" data-video="${v}">${t}</a></li>`).join('')}${p.link?`<li><a href="${p.link[0]}" target="_blank" rel="noopener">${p.link[1]}</a></li>`:''}</ul><div id="player"></div></div><div><h2>Look for</h2><ul>${F.look[p.kind].map(x=>`<li>${x}</li>`).join('')}</ul></div></section>
  <p class="nextco"><a href="./company.html">All companies</a><a href="./company.html?c=${next.id}">Next: ${next.name}</a></p>`;
  if(/^#(projects|tour)$/.test(location.hash))document.querySelector(location.hash).scrollIntoView();
  if(canEmbed)main.addEventListener('click',e=>{const a=e.target.closest('[data-video]');if(!a)return;e.preventDefault();document.querySelector('#player').innerHTML=`<iframe title="Tour video" src="https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; gyroscope; accelerometer" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="${yt(a.dataset.video)}" target="_blank" rel="noopener">Not playing? Open on YouTube</a>`});
}else{
  main.innerHTML=`${projectTabs('company')}<section class="cohead"><h1>Projects by company</h1><p>Pick a place you want to work. Get project ideas that fit what they do.${member?'':' The ones marked Free are open to try.'}</p></section>${Object.values(FIELDS).flatMap(f=>Object.entries(f.kinds).map(([k,l])=>[k,l,f.places])).map(([k,l,places])=>`<section class="cogroup"><h2>${l}</h2><div>${places.filter(x=>x.kind===k).map(x=>open(x.id)?`<a href="./company.html?c=${x.id}"><strong>${x.name}${member?'':' <b class="freetag">Free</b>'}</strong><span>${own[x.id]?.[0]||roles[x.role].ideas[0][0]}</span></a>`:`<a class="shut" href="./commerce.html"><strong>${x.name} ${lock}</strong><span>${x.what}</span></a>`).join('')}</div></section>`).join('')}`;
}
