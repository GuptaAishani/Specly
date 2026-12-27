import './site.js';
import {flight} from './flight.js?v=1227j';
import {samples,sampleDiagram,evaluateSample} from './sample-engine.js';
// Old links and sign-in emails that land here still work.
if(/sample=|access_token|code=|type=recovery/.test(location.search+location.hash))location.replace((/sample=/.test(location.search)?'./projects.html':'./login.html')+location.search+location.hash);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
flight($('#flight'));
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// The free drone arm sample redesigns itself as you scroll. The numbers come from the same math as the real tool.
const plans=[k=>({length:140,width:30,thickness:Math.round(mix(2,5,k)*2)/2})],last=[];
function redesign(i,k){const d={...samples[i].design,...plans[i](k)},key=JSON.stringify(d);if(last[i]===key)return;last[i]=key;$(`[data-diagram="${i}"]`).innerHTML=sampleDiagram(i,d);const r=evaluateSample(i,d),c=r.checks[0],e=$(`[data-read="${i}"]`);e.textContent=`${c.label}: ${c.value.toFixed(c.value<1?2:1)} ${c.unit}, limit ${+c.limit.toFixed(2)} ${c.unit}. ${c.pass?'Pass':'Fail'}`;e.classList.toggle('ok',c.pass);const l=$('.line');l.classList.toggle('ok',c.pass);if(c.pass)$('.mm').textContent=c.value.toFixed(1)}
const at=(e,H)=>{const b=e.getBoundingClientRect();return cl(-b.top/Math.max(1,b.height-H))};
const tunnel=$('.tunnel'),layers=$$('.layer'),sheets=$$('.sheet'),wall=$('.wall'),rows=$$('.rows p'),insta=$('.insta'),pitch=$('.pitch'),STEPS=3.75;
let goal=0,cur=0,busy=false;
function door(t){const W=innerWidth,H=innerHeight,m=Math.min(W,H),far=Math.hypot(Math.max(.5*W,1),.58*H)+20,small=m*.105;
  layers.forEach((l,i)=>{const u=t-i,seen=i===0?1:ease(cl((u+.32)/.2)),g=cl(u/.6),r=u<=0?small*seen:small*Math.pow(far/small,ease(g)),z=Math.min(1,Math.max(.25,r/(m*.42)));
    const cover=i<layers.length-1&&t-i-1>=.6;l.style.visibility=r<1||cover?'hidden':'visible';l.style.setProperty('--r',r.toFixed(1)+'px');l.style.setProperty('--z',z.toFixed(4));l.style.setProperty('--o',ease(cl((u-.42)/.3)).toFixed(4));l.classList.toggle('on',u>.62&&u<1.3)});
  const m0=$('.mouth');m0.style.visibility=t>.6?'hidden':'visible';m0.style.setProperty('--q',cl(t/.35).toFixed(3));
  const c=cl((t-3.12)/.38),pop=c<=0?0:1-Math.pow(2,-9*c)*Math.cos(c*9);pitch.style.visibility=c>0?'visible':'hidden';pitch.style.transform=`translate(-50%,-50%) scale(${pop.toFixed(4)})`;pitch.style.opacity=cl(c*5);const cc=ease(c);tunnel.classList.toggle('pitched',c>.05);
  const f=t%1,s=$('.tunnel .swim');s.style.transform=`translate(-50%,-50%) translate(${(Math.sin(t*2.2)*W*.17*(1-cc)).toFixed(1)}px,${(Math.cos(t*3.1)*H*.07*(1-cc)-cc*H*.17).toFixed(1)}px) scale(${(1.15-.62*ease(cl(f/.6))+.62*ease(cl((f-.7)/.3))+(1.05-(1.15-.62*ease(cl(f/.6))+.62*ease(cl((f-.7)/.3))))*cc).toFixed(3)}) rotate(${(Math.sin(t*6)*8).toFixed(1)}deg)`}
function step(){busy=false;const H=innerHeight;cur+=(goal-cur)*.16;if(Math.abs(goal-cur)<.0008)cur=goal;door(cur);if(cur!==goal)tick()}
function tick(){if(!busy){busy=true;requestAnimationFrame(step)}}
function onScroll(){const H=innerHeight;goal=at(tunnel,H)*STEPS;tick();
  redesign(0,ease(cl((-sheets[0].getBoundingClientRect().top+H*.12)/(H*.72))));
  const w=at(wall,H);wall.style.setProperty('--w',w.toFixed(4));wall.style.setProperty('--ask',ease(cl((w-.5)/.22)).toFixed(4));for(const r of rows)r.style.setProperty('--x',((w-.5)*+r.dataset.v).toFixed(4));
  const f=at(insta,H),pre=cl(1-insta.getBoundingClientRect().top/H);insta.style.setProperty('--s',ease(cl(f/.62)).toFixed(4));insta.style.setProperty('--u',ease(pre).toFixed(4));}
if(still){document.body.classList.add('calm');plans.forEach((_,i)=>redesign(i,1))}
else{addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();cur=goal;door(cur)}
// How many internships each satellite company has on our list right now
fetch('./internships.json').then(r=>r.json()).then(d=>{for(const b of $$('.fleet [data-co]')){const n=d.internships.filter(x=>x.company===b.dataset.co).length;if(n)b.querySelector('span').textContent=`${b.dataset.co==='Amazon Leo'?'Amazon':b.dataset.co}, ${n} internship${n>1?'s':''}`}}).catch(()=>{});
