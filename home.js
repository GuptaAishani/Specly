import './site.js';
import {askField} from './pond.js?v=1231a';
import {flight} from './flight.js?v=1229k';
import {samples,sampleDiagram,evaluateSample} from './sample-engine.js';
// Old links and sign-in emails that land here still work.
if(/sample=|access_token|code=|type=recovery/.test(location.search+location.hash))location.replace((/sample=/.test(location.search)?'./projects.html':'./login.html')+location.search+location.hash);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// the opening animation waits until a field is picked, so nobody misses it
{const h=document.documentElement,asked=h.classList.contains('asking');askField().then(()=>{if(asked){h.classList.add('wait');setTimeout(()=>h.classList.remove('wait'),7000)}flight($('#flight'))})}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// The free drone arm sample redesigns itself as you scroll: the same 3D part, stress test and math as the real project page.
const plan=k=>({...samples[0].design,length:140,width:30,thickness:Math.round(mix(2,5,k)*2)/2}),tests=new Map(),TOP=evaluateSample(0,plan(0)).checks[0].value;
let last='',look=null;
function redesign(k){const d=plan(k),key=JSON.stringify(d);if(last===key)return;last=key;const c=evaluateSample(0,d).checks[0],e=$('.read');e.innerHTML=`<b>${c.pass?'Pass':'Fail'}</b><span>Bends ${c.value.toFixed(1)} mm. The limit is ${c.limit.toFixed(1)} mm.</span><span>${d.length} mm long, ${d.thickness} mm thick</span>`;e.classList.toggle('ok',c.pass);const l=$('.line');l.classList.toggle('ok',c.pass);if(c.pass)$('.mm').textContent=c.value.toFixed(1);look?.(d,c.value)}
async function bench(){try{const[{CadView,rampCSS},{simulate}]=await Promise.all([import('./cad.js'),import('./solve.js')]),v=new CadView(),box=$('.dia .cadbox'),q=samples[0].mission;v.place(box);v.a=.62;v.b=.4;box.querySelector('.scale').style.background=rampCSS;
  const peak=simulate(q,plan(0),{fast:true}).peak;v.spin=0; // one colour scale for every version, so less stress looks like less stress
  look=(d,mm)=>{const t=d.thickness;if(!tests.has(t))tests.set(t,{...simulate(q,d,{fast:true}),peak});v.show('structure',d,{mode:'fea',payload:'camera',sim:tests.get(t),mission:q});
    // the part bends as far as its own numbers say, so the thin one droops and the thick one holds
    const pose=v.anim,far=Math.min(1,mm/TOP);v.anim=s=>{if(!still)v.a=.62+.2*Math.sin(s*.5);pose(Math.acos(1-2*far*(still?1:.8+.2*Math.sin(s*2.4)))/1.6)}};
  v.canvas.setAttribute('aria-label','3D stress test of the drone arm from the free project');const now=JSON.parse(last);look(now,evaluateSample(0,now).checks[0].value)}
  catch(e){console.warn('3D is not available here',e);$('.dia .cadbox').innerHTML=sampleDiagram(0,JSON.parse(last))}}
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();bench()}},{rootMargin:'120% 0px'}).observe($('.bench'));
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
  redesign(ease(cl((-sheets[0].getBoundingClientRect().top+H*.12)/(H*.72))));
  const w=at(wall,H);wall.style.setProperty('--w',w.toFixed(4));wall.style.setProperty('--ask',ease(cl((w-.5)/.22)).toFixed(4));for(const r of rows)r.style.setProperty('--x',((w-.5)*+r.dataset.v).toFixed(4));
  const f=at(insta,H),pre=cl(1-insta.getBoundingClientRect().top/H);insta.style.setProperty('--s',ease(cl(f/.62)).toFixed(4));insta.style.setProperty('--u',ease(pre).toFixed(4));}
if(still){document.body.classList.add('calm');redesign(1)}
else{addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();cur=goal;door(cur)}
// How many internships each satellite company has on our list right now
fetch('./internships.json').then(r=>r.json()).then(d=>{for(const b of $$('.fleet [data-co]')){const n=d.internships.filter(x=>x.company===b.dataset.co).length;if(n)b.querySelector('span').textContent=`${b.dataset.co==='Amazon Leo'?'Amazon':b.dataset.co}, ${n} internship${n>1?'s':''}`}}).catch(()=>{});

// The interview practice picture: the COPV question, moving only while you can see it.
{const cv=$('.drill canvas');if(cv){let on=false,D,c;const size=()=>{const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth;cv.width=w*d;cv.height=w*d*.75;c=cv.getContext('2d');c.setTransform(cv.width/640,0,0,cv.height/480,0,0)};
new IntersectionObserver(async e=>{on=e[0].isIntersecting;if(on&&!D){D=await import('./practice-draw.js?v=1229h');size();addEventListener('resize',()=>{size();if(still)D.draw(c,11,1.4,0,1)});if(still){D.draw(c,11,1.4,0,1);return}requestAnimationFrame(function f(ms){if(on)D.draw(c,11,ms/1000,0,1);requestAnimationFrame(f)})}},{rootMargin:'100px'}).observe(cv)}}
