// Interview practice. Everyone sees the whole list. Without a paid membership only the first few open; the rest are dim and cannot be clicked.
import './site.js?v=1228v';
import {account,isMember} from './access.js';
import {QUESTIONS,TOPICS,LEVELS,FREE_SOLUTIONS} from './practice-data.js?v=1229h';
import {board,watchBoard} from './practice-board.js?v=1229h';
import {draw,W,H} from './practice-draw.js?v=1229h';
const main=document.querySelector('#main'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,N=QUESTIONS.length;
const topicName=k=>TOPICS.find(t=>t[0]===k)[1],save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let done=new Set(load('guppy-practice',[])),topic='all',level=0,member=false,known=false,signedIn=false,note='',stop=()=>{};
const ready=account().then(async a=>{signedIn=a.signedIn;member=await isMember();known=true});
const dots=l=>`<span class="lv" role="img" aria-label="Level ${l} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'on':''}"></i>`).join('')}</span>`;
const lock='<svg class="qlock" viewBox="0 0 12 14" width="13" height="15" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="1" y="6" width="10" height="7.5" rx="1.8" fill="currentColor"/></svg>';
const down='<svg class="down" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 2v11M3 8.5 8 13.5l5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const open=n=>n<=FREE_SOLUTIONS||member;
const fit=cv=>{const d=Math.min(devicePixelRatio||1,2),w=Math.max(80,cv.clientWidth);cv.width=Math.round(w*d);cv.height=Math.round(w*d*H/W);const c=cv.getContext('2d');c.setTransform(cv.width/W,0,0,cv.height/H,0,0);return c};

// The same chained lock as Internships. Visitors: the guppy locks up under the list and throws the key away. Members: it swims in and opens up, once a visit.
const root=document.querySelector('#gate');let asked=false;
const words=a=>`<h2>Practice comes with full access</h2><ul><li>Every question: mechanical, aerospace and electrical</li><li>Worked solutions that move step by step</li><li>What to say in the interview</li></ul><a class="button big" href="./commerce.html">Get full access</a>${a.signedIn?'':'<a class="alt" href="./login.html?next=practice">I’m a member, sign in</a>'}`;
function showLock(){if(!known||!root.isConnected)return;root.hidden=false;if(asked)return;asked=true;import('./gate.js?v=1229c').then(m=>m.gate(root,words)).catch(e=>{console.warn('No lock scene',e);if(member){root.remove();return}root.querySelector('.gatecard').innerHTML=words({signedIn});root.classList.add('inpage','shown','flat')})}
function toLock(){const c=root.querySelector('.gatecard');c.tabIndex=-1;root.scrollIntoView({block:'start',behavior:still?'instant':'smooth'});c.focus({preventScroll:true})}
const card=q=>{const o=open(q.n),inside=`<span class="qpic"><canvas data-n="${q.n}" aria-hidden="true"></canvas></span><span class="qmeta">${dots(q.level)} Level ${q.level}</span><strong>${q.t}</strong><span class="qtag">${o&&done.has(q.n)?'<b class="ok">Solved</b>':''}${!o?`${lock}<span class="sr">Needs full access</span>`:member?'':'<b>Free</b>'}</span>`;return o?`<a class="qcard" href="?q=${q.n}" data-q="${q.n}">${inside}</a>`:`<div class="qcard shut" aria-disabled="true">${inside}</div>`};
const section=(hit,make)=>TOPICS.map(([k,n,d])=>{const Q=hit.filter(q=>q.topic===k);return Q.length?`<section class="ptopic"><header><h2>${n}</h2><p>${d}</p></header>${make(Q)}</section>`:''}).join('');
// Members get every card. Everyone else gets the free ones, then the rest sinks into the dark: no counts, and each row dissolves before it ends.
function body(hit){if(member||!known)return section(member?hit:hit.filter(q=>open(q.n)),Q=>`<div class="qgrid">${Q.map(card).join('')}</div>`);
  const free=hit.filter(q=>open(q.n)),shut=hit.filter(q=>!open(q.n));
  return (free.length?`<section class="ptopic"><header><h2>Start here</h2><p>These are free, with the full solution.</p></header><div class="qgrid">${free.map(card).join('')}</div></section>`:'')+(shut.length?`<section class="deep"><span class="bub" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><div class="deephead"><div><h2>It goes deeper</h2><p>That was just the surface. Full access takes you the rest of the way down.</p></div><button type="button" class="button tolock" data-tolock>${lock}Unlock all${down}</button></div>${section(shut,Q=>`<div class="sink">${Q.map(card).join('')}</div>`)}</section>`:'')}
function list(){stop();queueMicrotask(showLock);document.title='Aerospace and mechanical interview questions | guppyfish';
  const show=q=>(topic==='all'||q.topic===topic)&&(!level||q.level===level),hit=QUESTIONS.filter(show);
  main.innerHTML=`<section class="cohead"><h1>Practice the interview <span class="beta">Beta</span></h1><p>Technical questions for aerospace, mechanical and electrical engineering, from beams, gears and heat sinks to COPVs and cryogenic tanks. Each one has a moving drawing. They are included with full access, so you don’t need to buy a separate interview question site.</p></section>
  <p class="wip"><b>Work in progress.</b> More questions are on the way. Think an answer is wrong? <a href="./contact.html">Tell me</a> and I’ll check it.</p>
  <section class="pfind"><div class="pick" role="group" aria-label="Topic"><button type="button" data-topic="all" aria-pressed="${topic==='all'}">All topics</button>${TOPICS.map(([k,n])=>`<button type="button" data-topic="${k}" aria-pressed="${topic===k}">${n}</button>`).join('')}</div>
  <div class="pick lvls" role="group" aria-label="Level"><button type="button" data-level="0" aria-pressed="${!level}">Any level</button>${[1,2,3,4,5].map(l=>`<button type="button" data-level="${l}" aria-pressed="${level===l}"><b>${l}</b> ${LEVELS[l]}</button>`).join('')}</div></section>
  <div class="tallyrow"><p class="tally" role="status">${note}${done.size?`You have solved ${done.size} so far. `:''}</p></div>
  ${body(hit)||'<p class="none">No questions match yet. Try another level or topic.</p>'}${known&&!member?board():''}`;
  watchBoard(main);
  const cs=[...main.querySelectorAll('.qpic canvas')];const paint=()=>cs.forEach(cv=>draw(fit(cv),+cv.dataset.n,1.35,0,1,true));paint();
  // the drawing moves while you point at it
  let raf=0;const off=[];cs.forEach(cv=>{const a=cv.closest('a');if(still||!a)return;a.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;const c=fit(cv),t0=performance.now();cancelAnimationFrame(raf);(function f(now){draw(c,+cv.dataset.n,1.35+Math.max(0,now-t0)/1000,0,1,true);raf=requestAnimationFrame(f)})(t0)});a.addEventListener('pointerleave',()=>cancelAnimationFrame(raf))});
  addEventListener('resize',paint);stop=()=>{cancelAnimationFrame(raf);removeEventListener('resize',paint)}}

const lines=e=>e?`<div class="eqs">${e.map(([a,b,r])=>`<div><span>${a}</span><span>${b}</span><strong>${r}</strong></div>`).join('')}</div>`:'';
function question(n){stop();if(root.isConnected)root.hidden=true;const q=QUESTIONS[n-1],P=QUESTIONS[n-2],X=open(n+1)?QUESTIONS[n]:null;document.title=`${q.t} | guppyfish`;
  main.innerHTML=`<nav class="qnav" aria-label="Questions"><a href="./practice.html" data-q="0">All questions</a><span>${P?`<a href="?q=${P.n}" data-q="${P.n}">Previous</a>`:''}${X?`<a href="?q=${X.n}" data-q="${X.n}">Next</a>`:''}</span></nav>
  <article class="qwrap"><div class="qstage"><div class="qboard"><canvas class="live" role="img" aria-label="Moving drawing for the question: ${q.t}"></canvas><canvas class="pen" aria-hidden="true"></canvas></div><div class="qtools"><button type="button" data-pen aria-pressed="false">Draw on it</button><button type="button" data-wipe hidden>Clear my drawing</button><span class="now" aria-live="polite"></span></div></div>
  <div class="qside"><p class="qmeta">${topicName(q.topic)} ${dots(q.level)} Level ${q.level}, ${LEVELS[q.level].toLowerCase()}</p><h1>${q.t}</h1><p class="ask">${q.q}</p><dl class="given">${q.g.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <form class="try">${q.a.pick?`<fieldset><legend>Your answer</legend>${q.a.pick.map((p,i)=>`<label><input type="radio" name="a" value="${i}"> ${p}</label>`).join('')}</fieldset>`:`<label for="a">${q.a.ask}</label><span class="num"><input id="a" name="a" type="text" inputmode="decimal" autocomplete="off"><i>${q.a.u}</i></span>`}<button class="button primary">Check</button></form><p class="verdict" role="status"></p>
  <details class="hint"><summary>Give me a hint</summary><p>${q.h}</p></details><section class="qsol" aria-label="Solution"><p class="note">Loading…</p></section></div></article>`;
  const cv=main.querySelector('.live'),pen=main.querySelector('.pen'),board=main.querySelector('.qboard'),now=main.querySelector('.now');let c,step=0,s0=0,raf=0,on=true,T0=performance.now();
  const paint=ms=>{const t=still?1.35:(ms-T0)/1000+.3,k=still||!step?1:Math.min(1,(ms-s0)/1300);draw(c,n,t,step,k*k*(3-2*k))};
  const loop=ms=>{if(on)paint(ms);raf=requestAnimationFrame(loop)};
  let strokes=[],drawing=null;const ink=()=>{const g=fit(pen);g.lineCap=g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#1f5f7a';for(const s of strokes){g.beginPath();s.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}main.querySelector('[data-wipe]').hidden=!strokes.length};
  const size=()=>{c=fit(cv);ink();if(still)paint(0)};size();addEventListener('resize',size);const io=new IntersectionObserver(e=>on=e[0].isIntersecting);io.observe(cv);if(!still)raf=requestAnimationFrame(loop);
  document.fonts?.ready.then(()=>still&&paint(0));
  const at=e=>{const r=pen.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  pen.onpointerdown=e=>{drawing=[at(e)];strokes.push(drawing);pen.setPointerCapture(e.pointerId)};pen.onpointermove=e=>{if(drawing){drawing.push(at(e));ink()}};pen.onpointerup=pen.onpointercancel=()=>{drawing=null;ink()};
  main.querySelector('[data-pen]').onclick=e=>{const p=board.classList.toggle('inking');e.currentTarget.setAttribute('aria-pressed',p);e.currentTarget.textContent=p?'Stop drawing':'Draw on it'};main.querySelector('[data-wipe]').onclick=()=>{strokes=[];ink()};
  stop=()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);io.disconnect()};
  const say=main.querySelector('.verdict');main.querySelector('.try').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target).get('a');let ok,msg='';
    if(v===null||String(v).trim()===''){say.className='verdict';say.textContent='Put in an answer first.';return}
    if(q.a.pick)ok=+v===q.a.ok;else{const x=parseFloat(String(v).replace(/[,\s]/g,'').replace('−','-'));if(!Number.isFinite(x)){say.className='verdict';say.textContent='Type a number.';return}const r=Math.abs(x)/q.a.n;ok=Math.abs(x-q.a.n)<=q.a.n*q.a.tol;if(!ok)msg=x<0&&Math.abs(r-1)<=q.a.tol?' The size is right. Check the direction.':Math.abs(Math.log10(r)-Math.round(Math.log10(r)))<.015&&Math.abs(Math.log10(r))>.5?' The digits are right. Check your units.':Math.abs(r-2)<.05||Math.abs(r-.5)<.02?' You are off by a factor of 2.':''}
    say.className='verdict '+(ok?'yes':'no');say.textContent=ok?'That’s right. Now say it out loud in 20 seconds, like they asked you.':`Not yet.${msg||' Try the hint, or change your approach.'}`;if(ok){done.add(n);save('guppy-practice',[...done])}};
  const box=main.querySelector('.qsol');ready.then(async()=>{if(!box.isConnected)return;
    let S;try{S=(await import(n<=FREE_SOLUTIONS?'./practice-free.js?v=1229h':'./practice-answers.js?v=1229h')).solutions[n]}catch(e){console.warn(e);box.innerHTML='<p class="note">The solution did not load. Refresh the page to try again.</p>';return}
    if(!box.isConnected)return;box.innerHTML=`<button type="button" class="button big reveal">Show the solution</button>`;box.firstChild.onclick=()=>{
      box.innerHTML=`<div class="solsteps"><h2>Solution</h2><p>Tap a step to see it on the drawing.</p><ol>${S.s.map((x,i)=>`<li><button type="button" data-step="${i+1}" aria-expanded="false">${x.t}</button><div class="solbody"><p>${x.b}</p>${lines(x.e)}</div></li>`).join('')}</ol></div><div class="saythis"><h3>Say it in the interview</h3><p>${S.say}</p></div><details class="hint"><summary>They will probably ask next</summary><p>${S.next}</p></details>`;
      const go=k=>{step=k;s0=performance.now();box.querySelectorAll('[data-step]').forEach(b=>{const o=+b.dataset.step===k;b.setAttribute('aria-expanded',o);b.parentElement.classList.toggle('open',o)});now.textContent=k?S.s[k-1].t:'';if(still)paint(0);if(k&&innerWidth<=900){const y=box.querySelector(`[data-step="${k}"]`).getBoundingClientRect().top-main.querySelector('.qstage').offsetHeight-10;if(y<0||y>innerHeight*.35)scrollBy({top:y,behavior:still?'instant':'smooth'})}};
      box.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(+b.dataset.step===step?0:+b.dataset.step));go(1);box.querySelector('[data-step="1"]').focus({preventScroll:true})}})}

function route(top=true){const n=Math.round(+new URLSearchParams(location.search).get('q')),real=n>=1&&n<=N;
  // a link to a locked question: check the membership first, then send visitors to the list
  if(real&&!open(n)){if(!known){stop();main.innerHTML='<p class="none">Loading…</p>';ready.then(()=>route(top));return}history.replaceState({},'','./practice.html');note='That question comes with full access. The first 3 are free. ';list();note=''}else real?question(n):list();if(top)scrollTo({top:0,behavior:'instant'})}
let back=0;main.addEventListener('click',e=>{const a=e.target.closest('a[data-q]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();if(!/q=/.test(location.search))back=scrollY;history.pushState({},'',+a.dataset.q?`?q=${a.dataset.q}`:'./practice.html');route();if(!+a.dataset.q)scrollTo({top:back,behavior:'instant'});return}
  if(e.target.closest('[data-tolock]')){toLock();return}const t=e.target.closest('[data-topic],[data-level]');if(t){if(t.dataset.topic)topic=t.dataset.topic;else level=+t.dataset.level;list();main.querySelector(t.dataset.topic?`[data-topic="${topic}"]`:`[data-level="${level}"]`).focus({preventScroll:true})}});
addEventListener('popstate',()=>{route();if(!/q=/.test(location.search))scrollTo({top:back,behavior:'instant'})});
route(false);ready.then(()=>{if(!/q=/.test(location.search))list()});
