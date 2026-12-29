import './site.js';
import {film} from './mfilm.js?v=1229g';
import {samples,sampleDiagram,evaluateSample} from './sample-engine.js';
document.querySelectorAll('.topright a[href="./internships.html"]').forEach(a=>a.href='./internships.html?major=mech');
document.querySelectorAll('.topright a[href="./tours.html"]').forEach(a=>a.href='./tours.html?major=mech');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// one choice, shown in the gears, the filter and the list
const go=$('#togo'),trades=$$('.trade'),picks=$$('[data-pick]');
function filter(i){trades.forEach((t,k)=>t.hidden=i>=0&&k!==i);picks.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pick===i))}
film($('#film'),i=>{filter(i);go.textContent=i<0?'See all the companies':'See the '+trades[i].querySelector('h3').textContent.toLowerCase()+' companies'});
$('.picks').addEventListener('click',e=>{const b=e.target.closest('button');if(b)filter(+b.dataset.pick)});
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
const at=(e,H)=>{const b=e.getBoundingClientRect();return cl(-b.top/Math.max(1,b.height-H))},sheets=$$('.sheet'),wall=$('.wall'),rows=$$('.rows p');
function onScroll(){const H=innerHeight;redesign(ease(cl((-sheets[0].getBoundingClientRect().top+H*.12)/(H*.72))));const w=at(wall,H);wall.style.setProperty('--w',w.toFixed(4));wall.style.setProperty('--ask',ease(cl((w-.5)/.22)).toFixed(4));for(const r of rows)r.style.setProperty('--x',((w-.5)*+r.dataset.v).toFixed(4))}
if(still){document.body.classList.add('calm');redesign(1)}else{addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll()}
// The interview practice picture: the gear question, moving only while you can see it.
{const cv=$('.drill canvas');if(cv){let on=false,D,c;const size=()=>{const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth;cv.width=w*d;cv.height=w*d*.75;c=cv.getContext('2d');c.setTransform(cv.width/640,0,0,cv.height/480,0,0)};
new IntersectionObserver(async e=>{on=e[0].isIntersecting;if(on&&!D){D=await import('./practice-draw.js?v=1228p');size();addEventListener('resize',()=>{size();if(still)D.draw(c,21,1.4,0,1)});if(still){D.draw(c,21,1.4,0,1);return}requestAnimationFrame(function f(ms){if(on)D.draw(c,21,ms/1000,0,1);requestAnimationFrame(f)})}},{rootMargin:'100px'}).observe(cv)}}
