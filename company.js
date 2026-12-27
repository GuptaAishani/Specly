import {projectTabs} from './site.js';
import {places,kinds,lookFor,sampleNames} from './tours-data.js';
import {own,fits} from './ideas-data.js';
import {FREE} from './access.js';
const canEmbed=/github\.io$|specly/.test(location.hostname)||location.search.includes('embed');
const main=document.querySelector('#main'),yt=id=>`https://www.youtube.com/watch?v=${id}`;
const id=new URLSearchParams(location.search).get('c')||location.hash.slice(1),p=places.find(x=>x.id===id);
const idea=([title,what,tools,say],tag)=>`<article class="idea"><span class="ideatag">${tag}</span><h3>${title}</h3><p>${what}</p><dl><dt>Tools</dt><dd>${tools}</dd><dt>What you can say</dt><dd>“${say}”</dd></dl></article>`;
if(p){
  document.title=`${p.name}: tour and projects | guppyfish`;
  const next=places[(places.indexOf(p)+1)%places.length];
  main.innerHTML=`${projectTabs('company')}<section class="cohead"><h1>${p.name}</h1><p>${p.what}. ${p.where}.${FREE.includes(p.id)?' The walk-through is free.':' The walk-through comes with full access. The video is free.'}</p><div class="herobtns"><a class="button rbf big" href="./tours.html#${p.id}">Walk inside</a><a class="button big" href="#projects">Explore projects</a><a class="button big" href="#tour">Watch the video</a></div></section>
  <section id="projects"><div class="sectionbar"><h2>Projects that fit</h2><p>Ideas for the kind of work they do. They do not promise a job, but they give you something real to talk about.</p></div><div class="ideas">${idea(own[p.id],`Inspired by ${p.name}`)}${fits[p.kind].map(x=>idea(x,`Good for ${p.kind==="nasa"?"NASA":kinds[p.kind].toLowerCase()}`)).join('')}</div>
  <a class="trynow" href="./projects.html?sample=${p.sample}"><strong>Try one right now, free</strong><span>${sampleNames[p.sample]}. Move the sliders and test it.</span></a></section>
  <section class="cotour" id="tour"><div><h2>The tour</h2><p>${p.note}</p><ul class="films">${p.videos.map(([v,t])=>`<li><a href="${yt(v)}" target="_blank" rel="noopener" data-video="${v}">${t}</a></li>`).join('')}${p.link?`<li><a href="${p.link[0]}" target="_blank" rel="noopener">${p.link[1]}</a></li>`:''}</ul><div id="player"></div></div><div><h2>Look for</h2><ul>${lookFor[p.kind].map(x=>`<li>${x}</li>`).join('')}</ul></div></section>
  <p class="nextco"><a href="./company.html">All companies</a><a href="./company.html?c=${next.id}">Next: ${next.name}</a></p>`;
  if(/^#(projects|tour)$/.test(location.hash))document.querySelector(location.hash).scrollIntoView();
  if(canEmbed)main.addEventListener('click',e=>{const a=e.target.closest('[data-video]');if(!a)return;e.preventDefault();document.querySelector('#player').innerHTML=`<iframe title="Tour video" src="https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; gyroscope; accelerometer" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="${yt(a.dataset.video)}" target="_blank" rel="noopener">Not playing? Open on YouTube</a>`});
}else{
  main.innerHTML=`${projectTabs('company')}<section class="cohead"><h1>Projects by company</h1><p>Pick a place you want to work. Get four project ideas that fit what they build.</p></section>${Object.entries(kinds).map(([k,l])=>`<section class="cogroup"><h2>${l}</h2><div>${places.filter(x=>x.kind===k).map(x=>`<a href="./company.html?c=${x.id}"><strong>${x.name}</strong><span>${own[x.id][0]}</span></a>`).join('')}</div></section>`).join('')}`;
}
