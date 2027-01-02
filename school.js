// The high school tab. Everything here is free, with no account. Progress is kept in this browser only.
import './site.js?v=0102e';
import {COURSES,LESSONS} from './school-data.js?v=0102e';
import {draw,W,H} from './school-draw.js?v=0102e';
const main=document.querySelector('#main'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let got={};try{got=JSON.parse(localStorage.getItem('guppy-school'))||{}}catch{}
const keep=()=>{try{localStorage.setItem('guppy-school',JSON.stringify(got))}catch{}};
const count=id=>Object.keys(got[id]||{}).length,done=l=>count(l.id)>=l.q.length,url=l=>`./high-school.html?lesson=${l.id}`;
let stop=()=>{};
const size=cv=>{const d=Math.min(devicePixelRatio||1,2),w=Math.max(200,cv.clientWidth),pw=Math.round(w*d),ph=Math.round(w*d*H/W);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}const c=cv.getContext('2d');c.setTransform(pw/W,0,0,ph/H,0,0);return c};
const stepTime=s=>Math.max(4200,1500+s.length*52);

function list(){stop();document.title='Not in college yet? Free calculus, physics and statics lessons | guppyfish';
  const next=LESSONS.find(l=>!done(l)),started=LESSONS.some(l=>count(l.id)),hero=LESSONS.find(l=>l.id==='derivative');
  main.innerHTML=`<section class="s-top"><div><h1>Not in college yet?</h1><p>Start here. Learn the math and physics that engineering is built on, one short lesson at a time. Each one has a moving drawing you can play with and three questions.</p><p>It’s all free, and you don’t need an account.</p><a class="button big" data-go href="${url(next||LESSONS[0])}">${started&&next?`Continue: ${next.t}`:'Start the first lesson'}</a></div>
  <figure class="s-hero"><canvas class="s-stage" role="img" aria-label="A line sliding along a curve, showing how its slope changes"></canvas><figcaption>A derivative is just how steep a curve is at one point.</figcaption></figure></section>
  ${COURSES.map(([k,n,d,need])=>`<section class="s-course" id="${k}"><header><h2>${n}</h2><p>${d}</p><p class="s-need">Know first: ${need}</p></header><ol class="s-list">${LESSONS.filter(l=>l.c===k).map(l=>`<li><a data-go href="${url(l)}"><b>${l.t}</b><span>${l.d}</span><em>${done(l)?'Done':count(l.id)?`${count(l.id)} of ${l.q.length}`:''}</em></a></li>`).join('')}</ol></section>`).join('')}
  <section class="s-more"><h2>Want to see where this goes?</h2><p>Look inside real aerospace companies on a <a href="./tours.html">tour</a>, or try a <a href="./practice.html">free interview question</a> to see these ideas on a real part.</p><p>Found a mistake, or want a topic added? <a href="./contact.html">Tell me</a> and I’ll fix it.</p></section>`;
  const cv=main.querySelector('.s-hero canvas');let raf,t0=performance.now();const f=now=>{const x=1.75*Math.sin((now-t0)/1900);draw(size(cv),hero.id,3,1,still?1:x,0);if(!still)raf=requestAnimationFrame(f)};document.fonts.ready.then(()=>{if(cv.isConnected)f(t0)});
  const rs=()=>still&&f(0);addEventListener('resize',rs);stop=()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs)}}

function lesson(l){stop();const n=LESSONS.indexOf(l),P=LESSONS[n-1],X=LESSONS[n+1],c=COURSES.find(k=>k[0]===l.c);document.title=`${l.t} | Free ${c[1]} lesson | guppyfish`;
  main.innerHTML=`<article class="s-lesson"><nav class="s-nav" aria-label="Lessons"><a data-go href="./high-school.html#${l.c}">All lessons</a><span>${X?`<a data-go href="${url(X)}">Next lesson</a>`:''}</span></nav>
  <h1>${l.t}</h1><p class="s-sub">${l.d}</p>
  <section class="s-play" aria-label="Animated lesson"><canvas class="s-stage" role="img" aria-label="${l.st.join(' ').replace(/"/g,'&quot;')}"></canvas>
  <div class="s-side"><p class="s-cap" aria-live="polite"></p><div class="s-steps">${l.st.map((_,i)=>`<button type="button" data-step="${i}" aria-label="Go to step ${i+1}"><i></i></button>`).join('')}</div><div class="s-ctl"><button type="button" data-back>Back</button><button type="button" class="main" data-play>Play</button><button type="button" data-next>Next</button></div></div></section>
  <section class="s-try"><label for="s-sl">${l.sl.l}</label><input id="s-sl" type="range" min="${l.sl.min}" max="${l.sl.max}" step="${l.sl.step}" value="${l.sl.v}"><output for="s-sl"></output><p>Drag it and watch the drawing.</p></section>
  <p class="s-use"><b>Where you’ll use it:</b> ${l.use}</p>
  <section class="s-q"><h2>Try it yourself</h2>${l.q.map((q,i)=>`<fieldset data-q="${i}"><legend>${q.q}</legend><div class="s-ans">${q.a.map((a,j)=>`<button type="button" data-a="${j}">${a}</button>`).join('')}</div><p class="s-why" role="status" hidden></p></fieldset>`).join('')}</section>
  <div class="s-end"><p role="status"></p>${X?`<a class="button big" data-go href="${url(X)}">Next: ${X.t}</a>`:`<a class="button big" data-go href="./high-school.html">See all lessons</a>`}</div></article>`;
  const $=q=>main.querySelector(q),cv=$('canvas'),cap=$('.s-cap'),play=$('[data-play]'),back=$('[data-back]'),nx=$('[data-next]'),sl=$('#s-sl'),out=$('.s-try output'),res=$('.s-try p'),bars=[...main.querySelectorAll('.s-steps i')],last=l.st.length-1;
  let step=0,at=0,on=!still,val=null,raf=0,prev=performance.now(),T=0,seen=true;
  const label=()=>{out.value=`${+(+sl.value).toFixed(2)}${l.sl.u}`};
  const ui=()=>{cap.textContent=l.st[step].replace(/F (cos|sin) θ/g,'F\u00a0$1\u00a0θ');back.disabled=!step&&at<.05;nx.disabled=step===last;play.textContent=on?'Pause':step===last&&at>=1?'Watch again':'Play'};
  const go=(i,k=0)=>{step=i;at=still?1:k;val=null;ui()};
  const paint=()=>{const ms=stepTime(l.st[step]);draw(size(cv),l.id,step,still?1:Math.min(1,at*ms/2600),val,T);bars.forEach((b,i)=>b.style.setProperty('--f',`${i<step?100:i===step?Math.round(at*100):0}%`))};
  const f=now=>{const dt=Math.min(60,now-prev);prev=now;if(seen){T+=dt/1000;if(val===null){const ms=stepTime(l.st[step]);if(on){at+=dt/ms;if(at>=1){if(step<last)go(step+1);else{at=1;on=false;ui()}}}else if(at*ms<2600)at=Math.min(2600/ms,at+dt/ms)}paint()}if(!still)raf=requestAnimationFrame(f)};
  const again=()=>{if(still)paint()};
  play.onclick=()=>{if(val!==null){val=null;on=true}else if(!on&&step===last&&at>=1){go(0);on=true}else on=!on;if(still){go(step===last?0:step+1);on=false}ui();again()};
  back.onclick=()=>{on=false;go(Math.max(0,step-(at<.15||still?1:0)));again()};nx.onclick=()=>{on=false;go(Math.min(last,step+1));again()};
  main.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{on=false;go(+b.dataset.step);again()});
  sl.oninput=()=>{on=false;val=+sl.value;label();res.textContent=l.sl.o(val);ui();play.textContent='Play the lesson';again()};
  label();ui();
  // pause while the drawing is off screen
  const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(cv);
  const end=$('.s-end p'),tell=()=>{const k=count(l.id);end.textContent=k>=l.q.length?'All three right. Nice work.':k?`${k} of ${l.q.length} right so far.`:''};
  const solve=(box,q)=>{box.querySelectorAll('button').forEach((b,j)=>{b.disabled=true;if(j===q.k)b.classList.add('yes')})};
  main.querySelectorAll('fieldset').forEach(box=>{const i=+box.dataset.q,q=l.q[i],w=box.querySelector('.s-why');
    box.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const ok=+b.dataset.a===q.k;w.hidden=false;w.classList.toggle('w',!ok);
      if(ok){solve(box,q);w.innerHTML=`<b>Right.</b> ${q.e}`;(got[l.id]??={})[i]=1;keep();tell()}else{b.classList.add('no');b.disabled=true;w.innerHTML='<b>Not quite.</b> Look at the drawing again and try another one.'}}});
  tell();document.fonts.ready.then(()=>{if(!cv.isConnected)return;prev=performance.now();still?paint():raf=requestAnimationFrame(f)});
  addEventListener('resize',again);stop=()=>{cancelAnimationFrame(raf);io.disconnect();removeEventListener('resize',again)}}

function route(top=true){const l=LESSONS.find(x=>x.id===new URLSearchParams(location.search).get('lesson'));l?lesson(l):list();if(location.hash&&!l)document.querySelector(location.hash)?.scrollIntoView();else if(top)scrollTo(0,0)}
main.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();history.pushState({},'',a.getAttribute('href'));route();const h=main.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.style.outline='none'}});
addEventListener('popstate',()=>route(false));route(false);
