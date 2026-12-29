import * as T from './vendor/three.module.min.js';
import * as FX from './street-fx.js';
import {makeGuppy,makeBubbles} from './guppy.js';
await Promise.race([document.fonts.load('850 40px Anybody'),new Promise(r=>setTimeout(r,1800))]).catch(()=>{});
import {FIELDS,fieldOf,tabs} from './tours-more.js?v=1229g';
import {props} from './street-props.js?v=1229g';
// Which street: ?major=mech, bio or biz. A link to one place (#rivian) picks its own street. Aerospace is the default.
const asked=new URLSearchParams(location.search).get('major'),FIELD=fieldOf(location.hash.slice(1))||(Object.hasOwn(FIELDS,asked||'')?asked:'aero'),{places,kinds,look:lookFor,street:STREET,name:FNAME}=FIELDS[FIELD],AERO=FIELD==='aero';
import {account,isFree,canWalk,isMember} from './access.js?v=1229g';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const yt=id=>`https://www.youtube.com/watch?v=${id}`;
// Videos play on the TV inside the tour. Only a Claude preview has to open YouTube instead.
const canEmbed=!/claude|usercontent/.test(location.hostname);
const FREE=places.filter(p=>isFree(p.id)).map(p=>p.id);
document.querySelectorAll('[data-fields]').forEach(e=>e.innerHTML=tabs(FIELD));
if(!AERO){document.title=`${FNAME} company tours | guppyfish`;const h=document.querySelector('#start h1 em');if(h)h.textContent=`${FNAME.toLowerCase()} companies`;const w=document.querySelector('#start>p');if(w&&!/open to you/.test(w.textContent))w.textContent=`${places.find(p=>isFree(p.id)).name} is free to walk. You just need a free account. No card, no payment.`;document.querySelector('#world').setAttribute('aria-label',`3D street of ${FNAME.toLowerCase()} companies`);document.querySelectorAll('.missing').forEach(e=>e.remove())}
let member=false;isMember().then(m=>{member=m;if(m)document.body.classList.add('is-member')});
const tag=p=>FREE.includes(p.id)?'<b class="freetag">Free</b>':'<b class="studiotag">Full access</b>';
let seen=[];try{seen=JSON.parse(localStorage.getItem('specly-tour-stamps')||'[]')}catch{}
const stamp=id=>{if(!seen.includes(id)){seen.push(id);try{localStorage.setItem('specly-tour-stamps',JSON.stringify(seen))}catch{}}count()};
const count=()=>$('#stamps').textContent=`${seen.filter(i=>places.some(p=>p.id===i)).length} of ${places.length} visited`;

/* ---------- the list under the street ---------- */
$('#groups').innerHTML=Object.entries(kinds).map(([k,label])=>`<div class="group"><h3>${label}</h3><div>${places.filter(p=>p.kind===k).map(p=>`<div class="place"><strong>${esc(p.name)} ${tag(p)}</strong><span>${esc(p.what)}, ${esc(p.where)}</span><div class="acts"><button class="button small" data-visit="${p.id}">Walk in</button><a class="button small" href="./company.html?c=${p.id}#projects">Explore projects</a></div><div class="vids">${p.videos.map(([id,t])=>`<a href="${yt(id)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}${p.link?`<a href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>`:''}</div></div>`).join('')}</div></div>`).join('');
$('#jump').innerHTML='<option value="">Pick a company</option>'+Object.entries(kinds).map(([k,l])=>`<optgroup label="${l}">${places.filter(p=>p.kind===k).map(p=>`<option value="${p.id}">${esc(p.name)}${FREE.includes(p.id)?" (free)":""}</option>`).join('')}</optgroup>`).join('');

/* ---------- 3D setup ---------- */
const canvas=$('#scene'),world=$('#world'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true})}catch{}
if(!renderer){world.style.display='none'}else{
const small=innerWidth<760;renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.6:1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;const skyEnv=FX.skyLight(renderer);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const cam=new T.PerspectiveCamera(60,1,.15,1500);cam.rotation.order='YXZ';
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,metalness:.05,...o}),glow=(c,i=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),toneMapped:i>1});
const M={ink:mat(0x1b1b1d),steel:mat(0xb9bfc6,{metalness:.75,roughness:.32}),white:mat(0xf1f1ec,{roughness:.45}),hi:mat(0xdfbf96,{roughness:.5}),red:mat(0xa63f4c),gold:mat(0xd9a531,{metalness:.8,roughness:.35}),dark:mat(0x2c2f36,{metalness:.4,roughness:.5}),glass:new T.MeshStandardMaterial({color:0xe6c3b6,metalness:.1,roughness:.08,transparent:true,opacity:.38}),panel:mat(0x20356e,{metalness:.5,roughness:.3}),lit:glow(0xffe2a0),warm:glow(0xfff0c9,1.6)};
const nozM=M.steel.clone(),nozG=M.gold.clone();nozM.side=nozG.side=T.DoubleSide;M.skin=new T.MeshPhysicalMaterial({...FX.skinTextures(),roughness:.42,metalness:.12,clearcoat:.5,clearcoatRoughness:.3});M.steel.roughness=.26;M.ink.roughness=.5;
const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o};
const cyl=(a,b,h,m,x=0,y=0,z=0,s=28)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,s),m);o.position.set(x,y,z);return o};
const lathe=(pts,m,s=36)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),s),m);
const grp=(...a)=>{const g=new T.Group();g.add(...a);return g};
const sign=(w,h,draw,scale=100)=>{const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const x=c.getContext('2d');draw(x,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}))};
const fit=(x,text,font,max,size)=>{do{x.font=font.replace('$',size)}while(x.measureText(text).width>max&&(size-=2)>10);return size};
const wrap=(x,text,max)=>{const out=[];let l='';for(const w of text.split(' ')){if(x.measureText(l+w).width>max&&l){out.push(l.trim());l=''}l+=w+' '}out.push(l.trim());return out};
const CAPS='850 $px Anybody, Arial, sans-serif',SER='850 $px Anybody, Arial, sans-serif';

/* ---------- hardware models (generic shapes, not real products) ---------- */
const nozzle=(r,m=M.steel)=>{const o=lathe([[r*.35,0],[r*.3,-r*.35],[r*.55,-r*.9],[r*.85,-r*1.6],[r,-r*2.2]],m);o.material=m===M.gold?nozG:nozM;return o};
function rocket(h=26,r=1.5){const g=grp(cyl(r,r,h*.6,M.skin,0,h*.3+2,0,48),cyl(r+.02,r+.02,h*.075,M.ink,0,h*.62+1.7,0,48),cyl(r,r,h*.16,M.skin,0,h*.73+1.4,0,48),cyl(r*1.05,r*1.05,.16,M.steel,0,h*.65+1.7,0,48),cyl(r*1.04,r*1.04,.14,M.steel,0,h*.81+1.35,0,48));
  const pts=[];for(let i=0;i<=16;i++){const k=i/16;pts.push([r*1.04*Math.sqrt(1-Math.pow(k,2.2)),h*.2*k])}const nose=lathe(pts,M.skin,48);nose.position.y=h*.81+1.4;g.add(nose,box(.05,h*.17,.05,M.ink,0,h*.89+1.2,r*.99));g.add(cyl(r+.03,r+.03,.5,M.hi,0,h*.5,0,48),cyl(r+.03,r+.03,.18,M.red,0,h*.5-.7,0,48),box(.34,h*.55,.22,M.skin,0,h*.31+2,-r-.05));
  cyl(r*1.02,r*.92,.9,M.dark,0,2);g.add(cyl(r*1.03,r*.95,1,M.dark,0,2.2,0,48));
  for(let i=0;i<4;i++){const p=new T.Group();p.add(box(.18,5.2,.5,M.ink,0,4.6,r+.16),box(.3,.5,.7,M.steel,0,2.2,r+.22));const gf=new T.Group();for(let j=-2;j<=2;j++)gf.add(box(.05,.34,1,M.steel,j*.24,0,0),box(1,.34,.05,M.steel,0,0,j*.24));gf.position.set(0,h*.62+1.7,r+.62);p.add(gf);p.rotation.y=i*Math.PI/2+.4;g.add(p)}
  for(let i=0;i<9;i++){const n=nozzle(r*.25);const a=i*Math.PI/4;n.position.set(i?Math.cos(a)*r*.66:0,1.9,i?Math.sin(a)*r*.66:0);g.add(n)}return g}
// the steel tower that holds a rocket up
function tower(h){const g=new T.Group(),w=.75;for(const x of[-w,w])for(const z of[-w,w])g.add(box(.13,h,.13,M.dark,x,h/2,z));for(let y=0;y<h-1;y+=1.7)for(let k=0;k<4;k++){const p=new T.Group(),d=box(.07,2.25,.07,M.dark,0,y+.85,w);d.rotation.z=(Math.round(y/1.7)+k)%2?.72:-.72;p.add(d,box(1.5,.09,.09,M.dark,0,y,w));p.rotation.y=k*Math.PI/2;g.add(p)}
  for(const y of[h*.42,h*.8])g.add(box(1.9,.22,.5,M.hi,1.5,y,0),box(.3,.5,1.5,M.ink,2.35,y,0));g.add(box(1.9,.12,1.9,M.ink,0,h,0),cyl(.05,.05,2.4,M.steel,0,h+1.2,0,6),cyl(.09,.09,h,M.steel,.4,h/2,.85,8),cyl(.09,.09,h,M.gold,-.1,h/2,.85,8));return g}
function engine(){const g=grp(cyl(.75,.75,1.2,M.steel,0,4.4),cyl(.5,.65,.8,M.gold,0,3.5)),n=nozzle(1.25,M.gold);n.position.y=3.2;g.add(n);const p=new T.Mesh(new T.TorusGeometry(.95,.16,12,40),M.steel);p.rotation.x=Math.PI/2;p.position.y=4;g.add(p,cyl(.34,.34,1.5,M.dark,1.2,4.2),cyl(.28,.28,1.2,M.steel,-1.15,4.1));for(const x of[-1.7,1.7])for(const z of[-1.4,1.4])g.add(box(.16,5.4,.16,M.hi,x,2.7,z));g.add(box(3.6,.2,3,M.hi,0,5.4,0));return g}
function jetEngine(){const g=new T.Group(),c=lathe([[1.55,-2],[1.8,-1.6],[1.85,0],[1.5,1.7],[1.1,2.4]],M.white);c.material=M.white.clone();c.material.side=T.DoubleSide;c.rotation.x=Math.PI/2;g.add(c);const fan=new T.Group();for(let i=0;i<22;i++){const b=box(.34,1.35,.05,M.dark,0,.82,0);b.rotation.y=.6;const p=new T.Group();p.add(b);p.rotation.z=i/22*Math.PI*2;fan.add(p)}const s=new T.Mesh(new T.ConeGeometry(.38,.9,24),M.ink);s.rotation.x=-Math.PI/2;s.position.z=-.3;fan.add(s);fan.position.z=-1.5;fan.userData.spin=2.4;g.add(fan);const lip=new T.Mesh(new T.TorusGeometry(1.62,.12,12,48),M.steel);lip.position.z=-2;g.add(lip);g.position.y=3;const o=grp(g,box(.4,2,.4,M.hi,-1,.9,.8),box(.4,2,.4,M.hi,1,.9,.8),box(3.4,.3,3.4,M.hi,0,.15,0));return o}
function plane(s=1){const g=new T.Group(),b=lathe([[0,-9],[.5,-8.4],[1,-7],[1.25,-5],[1.25,4],[.9,7],[.35,9.5],[0,9.8]],M.white);b.rotation.x=Math.PI/2;g.add(b);
  const wing=side=>{const sh=new T.Shape();sh.moveTo(0,-1.8);sh.lineTo(side*9.5,2.6);sh.lineTo(side*9.7,3.6);sh.lineTo(side*2,2.6);sh.lineTo(0,2.8);const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:false}),M.white);m.rotation.x=Math.PI/2;m.position.y=-.35;return m};g.add(wing(1),wing(-1));
  const tail=side=>{const m=wing(side);m.scale.set(.36,.36,.6);m.position.set(0,.4,7);return m};g.add(tail(1),tail(-1));const fs=new T.Shape();fs.moveTo(0,0);fs.lineTo(3,0);fs.lineTo(3.8,3.4);fs.lineTo(2.6,3.4);const fin=new T.Mesh(new T.ExtrudeGeometry(fs,{depth:.16,bevelEnabled:false}),M.hi);fin.rotation.y=-Math.PI/2;fin.position.set(.08,.8,5.6);g.add(fin);
  for(const x of[-3.6,3.6]){const e=cyl(.62,.5,2.2,M.ink,x,-1,.2);e.rotation.x=Math.PI/2;g.add(e)}for(let i=0;i<16;i++)for(const x of[-1.24,1.24])g.add(box(.05,.24,.18,M.ink,x,.3,-5+i*.62));g.add(cyl(.12,.12,1.5,M.steel,0,-1.9,-6),cyl(.12,.12,1.5,M.steel,-1.4,-1.7,1.4),cyl(.12,.12,1.5,M.steel,1.4,-1.7,1.4));for(const[x,z]of[[0,-6],[-1.4,1.4],[1.4,1.4]]){const w=cyl(.36,.36,.4,M.ink,x,-2.5,z);w.rotation.z=Math.PI/2;g.add(w)}g.position.y=2.86*s;g.scale.setScalar(s);return grp(g)}
function sat(){const g=grp(box(1.5,2,1.5,M.gold,0,0,0),box(.2,.2,1.2,M.steel,0,0,1.2),box(.2,.2,1.2,M.steel,0,0,-1.2));for(const z of[-1,1])for(let i=0;i<3;i++)g.add(box(.08,1.7,1.45,M.panel,0,0,z*(2.5+i*1.55)));const d=new T.Mesh(new T.SphereGeometry(1,28,14,0,6.3,0,.9),M.white);d.material=M.white.clone();d.material.side=T.DoubleSide;d.rotation.z=1.57;d.position.set(1.9,.3,0);d.rotation.y=Math.PI;g.add(d);g.position.y=3.4;return grp(g,cyl(.5,.7,2,M.ink,0,1.2),cyl(1.3,1.4,.25,M.hi,0,.13))}
function module(){const b=cyl(1.9,1.9,7,M.white,0,2.9);b.rotation.x=Math.PI/2;const g=grp(b);for(const z of[-3.5,3.5]){const e=cyl(z<0?1.1:1.9,z<0?1.9:1.1,.9,M.steel,0,2.9,z+(z<0?-.45:.45));e.rotation.x=Math.PI/2;g.add(e);const c=new T.Mesh(new T.TorusGeometry(2.1,.13,10,40),M.hi);c.position.set(0,2.9,z*.72);g.add(c)}for(let i=0;i<7;i++){const r=new T.Mesh(new T.TorusGeometry(1.92,.035,6,48),M.steel);r.position.set(0,2.9,-3+i);g.add(r)}for(const z of[-2.5,2.5])g.add(box(4.4,.9,.4,M.hi,0,.45,z));for(let i=-1;i<2;i++){const w=cyl(.42,.42,.1,M.ink,1.9,3.1,i*2.1);w.rotation.z=Math.PI/2;g.add(w)}return g}
function drone(){const g=grp(box(1.1,.5,2.2,M.ink,0,0,0),box(.7,.3,1.2,M.hi,0,.35,0));for(const x of[-1,1])for(const z of[-1,1]){const a=box(.16,.14,2.4,M.steel,x*.95,.1,z*1.1);a.rotation.y=x*z*.75;g.add(a,cyl(.16,.2,.5,M.ink,x*1.8,.3,z*1.95));const p=box(2.1,.03,.16,M.white,x*1.8,.58,z*1.95);p.userData.spin=x*16;p.userData.axis='y';g.add(p)}g.position.y=3.2;g.userData.bob=1;return grp(g,cyl(1.6,1.6,.2,M.hi,0,.1))}
function rover(){const g=grp(box(2.2,.5,2.8,M.white,0,1.5,0),box(1.5,.12,1.5,M.gold,0,1.82,.4),cyl(.09,.09,1.7,M.white,-.6,2.6,-1),box(.8,.34,.34,M.white,-.6,3.5,-1),box(.16,.16,.06,M.ink,-.8,3.5,-1.2),box(.16,.16,.06,M.ink,-.4,3.5,-1.2));for(const x of[-1.4,1.4])for(const z of[-1.4,0,1.4]){const w=cyl(.5,.5,.42,M.ink,x,.5,z,18);w.rotation.z=Math.PI/2;g.add(w)}g.scale.setScalar(1.35);return g}
const model={rocket:()=>rocket(),station:()=>module(),satellite:()=>sat(),aircraft:()=>plane(.62),engine:()=>jetEngine(),drone:()=>drone(),nasa:()=>rocket(32,1.8)};
const P=AERO?null:props({box,cyl,lathe,grp,M});if(P)Object.assign(model,P.model);

/* ---------- outside: the street at dusk ---------- */
const street=new T.Scene();street.fog=new T.Fog(0xc98a72,45,300);street.environment=skyEnv;street.environmentIntensity=.62;
const sky=FX.makeSky();street.add(sky);
street.add(new T.HemisphereLight(0xffd9c6,0x5a2a2c,.62));const sun=new T.DirectionalLight(0xffa766,3.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;street.add(sun,sun.target);const fill=new T.DirectionalLight(0xf0b7a4,.75);fill.position.set(40,40,80);street.add(fill);
const GAP=30,front=17,len=Math.ceil(places.length/2)*GAP;
const flat=(w,d,m,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;return o};
const under=[],lot=new T.MeshStandardMaterial({...FX.paveTextures(90,(900+len)/10),roughness:.95});lot.color.set(0x7d6258);
const way=new T.MeshStandardMaterial({...FX.paveTextures(1.5,(len+140)/6),roughness:.72}),rd=FX.road(len+140,GAP);rd.mesh.position.set(0,.005,-len/2+20);
under.push(flat(900,900+len,lot,0,-.04,-len/2),flat(9.4,len+140,way,-11.4,.12,-len/2+20),flat(9.4,len+140,way,11.4,.12,-len/2+20),rd.mesh);street.add(...under);
for(const x of[-6.82,6.82])street.add(box(.3,.2,len+140,M.steel.clone(),x,.06,-len/2+20));street.children.slice(-2).forEach(o=>{o.material.color.set(0x9a8176);o.material.metalness=0;o.material.roughness=.8;o.receiveShadow=true});
FX.mountains('./ridge.webp',-len/2,len/2).then(m=>{m.renderOrder=-5;street.add(m)}).catch(()=>{});
const trees=[],pads=[],lamps=[],blocks=[];
const doors=[],spots={},spinners=[],bobbers=[],hit=[];
const track=o=>o.traverse(c=>{if(c.userData.spin)spinners.push(c);if(c.userData.bob)bobbers.push(c)});
const wallT=FX.wallTextures(),tones=[0xead9c0,0x6d1a2e,0xbf6a45,0xf6ecdd,0x96505b,0xd0a76f].map(c=>new T.MeshStandardMaterial({color:c,...wallT})),rooms=FX.windows(3.5,3.05),shop=FX.windows(5,3.5,2.5,1.75),lobby=FX.windows(5.8,4.7,2.9,2.35);
const trunk=mat(0x4a3024,{roughness:.95});
places.forEach((p,i)=>{const free=FREE.includes(p.id),side=i%2?1:-1,z=-Math.floor(i/2)*GAP-14,g=new T.Group(),tone=tones[(i*5+(i>>2))%tones.length],h={rocket:14,nasa:20,aircraft:10,station:10,satellite:8.5,engine:9,drone:7.5,...P?.heights}[p.kind]+(i%3),W=24,D=20;
  g.add(box(W,h,D,tone,0,h/2,-D/2),box(W+.8,.6,D+.8,M.ink,0,h+.2,-D/2));
  if(p.kind==='aircraft'||p.kind==='station'){const r=cyl(W/2,W/2,D,tone,0,h,-D/2,40);r.rotation.x=Math.PI/2;r.scale.z=.34;g.add(r)}
  const keep=o=>(o.userData.keep=1,o);
  if(h>9.5){const wh=h-8.4,w=keep(new T.Mesh(new T.PlaneGeometry(W-3,wh),rooms));w.position.set(0,7.2+wh/2,.04);g.add(w);for(let x=-10.5;x<=10.6;x+=3.5)g.add(box(.2,wh+.7,.62,M.ink,x,7.2+wh/2,.28));g.add(box(W-2.4,.26,.8,M.ink,0,7.1,.34),box(W-2.4,.26,.8,M.ink,0,7.3+wh,.34))}
  for(const x of[-8.4,8.4]){const w=keep(new T.Mesh(new T.PlaneGeometry(5,3.5),shop));w.position.set(x,2.25,.05);g.add(w,box(5.4,.2,.5,M.ink,x,.4,.18),box(5.4,.16,1.5,M.hi,x,4.2,.7),box(.16,3.6,.3,M.ink,x-2.6,2.25,.12),box(.16,3.6,.3,M.ink,x+2.6,2.25,.12))}
  // roof: cooling units, ducts, tank, mast. walls: pipes and a base course
  for(let k=0;k<3;k++){const x=-8+k*6+(i*3+k)%3,z0=-5-((i+k*2)%4)*2.4;g.add(box(2.7,1.5,2.1,M.steel,x,h+1.2,z0),box(2.8,.12,2.2,M.ink,x,h+1.95,z0),cyl(.72,.72,.16,M.dark,x,h+2.06,z0,20))}g.add(box(12,.55,.75,M.steel,1,h+.85,-13),cyl(1.3,1.3,2.6,tone,8.3,h+1.8,-14,24),cyl(.05,.09,6.5,M.ink,-10.4,h+3.5,-2.2,8),box(1.5,.05,.05,M.ink,-10.4,h+5.4,-2.2),box(W+.9,.35,.35,M.hi,0,h-.35,.3));lamps.push([side*(front+2.2),h+6.8,z+side*10.4,1.5,1]);
  for(const x of[-11.6,11.5])g.add(cyl(.13,.13,h,M.steel,x,h/2,.2,10));g.add(box(W+.2,.55,.2,M.dark,0,.28,.06));
  // entrance: yellow frame, lit lobby, two sliding glass doors
  g.add(box(.5,4.9,1.4,M.hi,-3.1,2.45,.6),box(.5,4.9,1.4,M.hi,3.1,2.45,.6),box(6.7,.6,2.5,M.hi,0,5.1,1.05),box(5.2,.06,1.7,M.warm,0,4.78,1.1),(()=>{const l=new T.Mesh(new T.PlaneGeometry(5.8,4.7),lobby);l.position.set(0,2.35,.04);l.userData.keep=1;return l})());
  const dl=box(2.75,4.6,.09,M.glass,-1.4,2.3,.35),dr=box(2.75,4.6,.09,M.glass,1.4,2.3,.35);for(const d of[dl,dr])d.add(box(.09,4.6,.14,M.ink,-1.35),box(.09,4.6,.14,M.ink,1.35),box(.1,1,.2,M.steel,d===dl?1.05:-1.05,0,.1));g.add(dl,dr);
  const nm=sign(15,2.1,(x,w,hh)=>{x.fillStyle='#3a0a17';x.fillRect(0,0,w,hh);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#fff';fit(x,p.name,CAPS,w-90,118);x.fillText(p.name,w/2,hh/2+4)},80);g.add(box(15.4,2.4,.3,M.ink,0,6.7,2.1));nm.position.set(0,6.7,2.27);g.add(nm);if(free){const fs=sign(2.6,1.1,(x,w,hh)=>{x.fillStyle='#a63f4c';x.fillRect(0,0,w,hh);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=CAPS.replace('$',64);x.fillText('FREE',w/2,hh/2+4)});fs.position.set(5.2,4.6,2.36);g.add(fs)}
  const m=model[p.kind]();if(p.kind==='rocket'||p.kind==='nasa'){m.scale.setScalar(.62);m.position.set(9.4,.35,6.6);const tw=tower((p.kind==='nasa'?34:27)*.62);tw.position.set(7.35,.1,6.6);g.add(tw,cyl(2.1,2.4,.6,M.dark,9.4,.4,6.6),cyl(2.2,2.2,.08,M.hi,9.4,.72,6.6));pads.push([side*(front-6.6),.7,z+side*9.4])}else{m.scale.multiplyScalar(p.kind==='aircraft'?.78:.8);m.position.set(8.9,0,6.2);m.rotation.y=p.kind==='aircraft'?.7:-.5}g.add(m);track(m);
  for(const x of[-10.6,-6]){const hh=2.5+((i*7+x*3)%5+5)%5*.16;g.add(cyl(.11,.2,hh,trunk,x,hh/2,6.4,8),cyl(.78,.86,.42,M.dark,x,.3,6.4,20));const b1=cyl(.05,.09,1.3,trunk,x+.3,hh+.1,6.4,6),b2=cyl(.05,.09,1.2,trunk,x-.3,hh,6.55,6);b1.rotation.z=-.6;b2.rotation.z=.65;g.add(b1,b2);trees.push([side*(front-6.4),hh+1.05,z+side*-x*-1,1.45+((i+x)%3)*.09])}
  g.position.set(side*front,0,z);g.rotation.y=-side*Math.PI/2;street.add(g);dl.userData.keep=dr.userData.keep=1;FX.bake(dl);FX.bake(dr);m.traverse(c=>{if(c.userData.spin||c.userData.bob)FX.bake(c)});FX.bake(g);blocks.push([g,z,235]);const pick=box(W,h,1,new T.MeshBasicMaterial({visible:false}),0,h/2,.6);pick.userData.id=p.id;g.add(pick);hit.push(pick);
  spots[p.id]={side,z,dl,dr,open:0};doors.push(spots[p.id])});
{const L=new T.Group();for(let i=0;i<len/GAP*2+4;i++){const s=i%2?1:-1,z=-Math.floor(i/2)*GAP+1;L.add(cyl(.08,.15,6.4,M.ink,s*7.6,3.2,z,10),cyl(.24,.28,.5,M.ink,s*7.6,.3,z,12),box(1.9,.1,.16,M.ink,s*6.8,6.38,z),box(1.15,.12,.36,M.ink,s*6.3,6.34,z),box(1,.05,.26,M.warm,s*6.3,6.26,z));lamps.push([s*6.3,6.2,z,2.7,0])}street.add(L);FX.bake(L)}
// in this scene a building's own +x points along the street, so a tree at local x sits at z + side*x
const tufts=[];places.forEach((p,i)=>{const side=i%2?1:-1,z=-Math.floor(i/2)*GAP-14,k=small?330:760;const a=side<0?[-16.7,-15.7]:[15.7,16.7],c=side<0?[-8.5,-7.15]:[7.15,8.5];const g1=FX.grass([[...a,z-14.6,z-3.9],[...a,z+3.9,z+14.6]],k),g2=FX.grass([[...c,z-14.6,z-3.4],[...c,z+3.4,z+14.6]],k);tufts.push(g1,g2);blocks.push([g1,z,small?62:95],[g2,z,small?62:95]);const f=FX.leaves(trees.filter(t=>Math.abs(t[2]-z)<15&&Math.sign(t[0])===side),small?150:330);blocks.push([f,z,170]);street.add(g1,g2,f)});
street.add(FX.steam(pads.length?pads:[[0,-60,0]]),FX.glows(lamps),FX.shafts(Math.floor(len/GAP),GAP));
const beams=FX.rays(),jet=FX.jets(M.white),far=(()=>{const q=rocket(40,2.4);FX.bake(q);q.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.fog=false}});return FX.launch(q)})();street.add(beams,jet,far);if(!AERO)jet.visible=far.visible=false;
// mirror for the wet road: the same street seen from under the ground
const mirror=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType}),mcam=new T.PerspectiveCamera();mcam.rotation.order='YXZ';let detail=2,tick=0,shadeZ=1e9;
function reflect(){mcam.fov=cam.fov;mcam.aspect=cam.aspect;mcam.near=.15;mcam.far=1500;mcam.updateProjectionMatrix();mcam.position.set(cam.position.x,-cam.position.y,cam.position.z);mcam.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z);
  const off=[...under,...tufts];const was=off.map(o=>o.visible);for(const o of off)o.visible=false;sky.material.uniforms.lin.value=1;renderer.setRenderTarget(mirror);renderer.clear();renderer.render(street,mcam);renderer.setRenderTarget(null);sky.material.uniforms.lin.value=0;off.forEach((o,i)=>o.visible=was[i]);rd.u.refl.value=mirror.texture}
function live(now){FX.time.value=calm?12:now/1000%5000;const t=FX.time.value;sky.position.set(cam.position.x,0,cam.position.z);beams.position.set(cam.position.x-32,86,cam.position.z-430);far.position.set(4,-2,cam.position.z-430);jet.userData.tick(t,cam.position.z);far.userData.tick(calm?33:t);
  if(Math.abs(shadeZ-pos.z)>9){shadeZ=pos.z;const z=shadeZ-26;sun.target.position.set(0,0,z);sun.position.set(-46,58,z-92);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true}
  for(const[o,z,d]of blocks){const k=cam.position.z-z;o.visible=k<(detail<0?d<100?0:d*.6:d)&&k>-60}
  rd.u.mir.value=detail>0?1:0;if(detail>1||detail&&tick++%2)reflect()}
{const arch=grp(box(.8,9,.8,M.ink,-8,4.5,0),box(.8,9,.8,M.ink,8,4.5,0));const s=sign(17.4,3,(x,w,h)=>{x.fillStyle='#dfbf96';x.fillRect(0,0,w,h);x.fillStyle='#3a0a17';x.textAlign='center';x.textBaseline='middle';fit(x,STREET,SER,w-120,230);x.fillText(STREET,w/2,h/2+8)},70);s.position.set(0,9,.45);arch.add(s,box(17.4,3,.5,M.ink,0,9,.1));arch.position.z=6;arch.traverse(o=>{if(o.isMesh)o.castShadow=true});street.add(arch)}

/* ---------- inside: a hall built for whichever company you enter ---------- */
let hall=null,screens=[];
function buildHall(p){
  const s=new T.Scene();s.background=new T.Color(0x2e0c14);s.fog=new T.Fog(0x2e0c14,40,120);const n=Math.max(1,p.videos.length),L=26+n*20,H=12,cx=0;
  s.environment=skyEnv;s.environmentIntensity=.42;s.add(new T.HemisphereLight(0xffffff,0x8b8371,1.35));const k=new T.DirectionalLight(0xfff1d0,1.7);k.position.set(12,30,10);s.add(k);
  const fl=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#c9b49f';x.fillRect(0,0,256,256);x.strokeStyle='#a58d7c';x.lineWidth=3;x.strokeRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,L/4);return new T.MeshStandardMaterial({map:t,roughness:.18,metalness:.15})})();
  s.add(flat(26,L+20,fl,cx,0,-L/2+6),box(.4,H,L+20,mat(0xeadcc8),13,H/2,-L/2+6),box(.4,H,L+20,mat(0xdfccb4),-13,H/2,-L/2+6),box(26,H,.4,mat(0x5b1426),0,H/2,-L-3),(()=>{s.userData.back=box(26,H,.4,mat(0xeadcc8),0,H/2,15);return s.userData.back})());
  s.add(box(.06,.7,L+20,M.hi,12.75,.35,-L/2+6),box(.06,.7,L+20,M.hi,-12.75,.35,-L/2+6));for(const x of[-3.3,2.7])s.add(flat(.18,L+8,M.hi,x,.015,-L/2+4));
  for(let z=8;z>-L;z-=6){s.add(box(26,.45,.45,M.ink,0,H-.6,z),box(8,.1,.5,M.warm,4,H-.95,z),box(8,.1,.5,M.warm,-7,H-.95,z));const b=cyl(.07,.07,26,M.steel,0,H-1.7,z,6);b.rotation.z=Math.PI/2;s.add(b)}
  const crane=grp(box(24,.9,1.1,M.hi,0,H-2.4,0),box(1.4,1,1.5,M.red,-7,H-3.2,0),cyl(.03,.03,2,M.ink,-7,H-4.6,0,6));crane.userData.crane=L;s.add(crane);
  const welcome=sign(11,4.2,(x,w,h)=>{x.fillStyle='#dfbf96';x.fillRect(0,0,w,h);x.fillStyle='#3a0a17';x.textBaseline='alphabetic';fit(x,'Welcome to',SER,w,120);x.fillText('Welcome to',56,150);fit(x,p.name,CAPS,w-110,130);x.fillText(p.name,56,290);x.font='600 40px "Instrument Sans", Arial';x.fillText(p.what,58,366)},100);welcome.position.set(12.7,4.3,-4);welcome.rotation.y=-Math.PI/2;s.add(welcome);
  const items={rocket:[()=>{const r=rocket(20,1.7);r.rotation.x=-Math.PI/2;r.position.set(0,2.9,11);return grp(r,box(4.6,1.3,.5,M.hi,0,.65,6),box(4.6,1.3,.5,M.hi,0,.65,-3))},engine,()=>rocket(9.6,1)],station:[module,sat,rover],satellite:[sat,()=>{const g=sat();g.scale.setScalar(1.25);return g},engine],aircraft:[()=>{const g=plane(.78);return g},jetEngine,()=>plane(.62)],engine:[engine,jetEngine,engine],drone:[drone,()=>{const d=drone();d.scale.setScalar(1.5);return d},jetEngine],nasa:[rover,engine,()=>rocket(9.6,1.1)],...P?.items}[p.kind];
  screens=[];for(let i=0;i<n;i++){const z=-20-i*20,v=p.videos[i],W=12.8,h=7.2;
    s.add(box(.5,h+.7,W+.7,M.ink,12.75,5.1,z));const sc=sign(W,h,(x,w,hh)=>{x.fillStyle='#3a0a17';x.fillRect(0,0,w,hh);x.fillStyle='#dfbf96';x.beginPath();x.arc(w/2,hh*.36,76,0,7);x.fill();x.fillStyle='#3a0a17';x.beginPath();x.moveTo(w/2-22,hh*.36-36);x.lineTo(w/2+42,hh*.36);x.lineTo(w/2-22,hh*.36+36);x.fill();x.fillStyle='#fff';x.textAlign='center';const t=v?v[1]:p.link[1];x.font=SER.replace('$',74);wrap(x,t,w-160).forEach((l,j)=>x.fillText(l,w/2,hh*.68+j*78))},90);sc.position.set(12.45,5.1,z);sc.rotation.y=-Math.PI/2;sc.userData.film=i;s.add(sc);screens.push({mesh:sc,z,W,h,video:v});
    const it=items[i%items.length]();it.position.x+=-7.4;it.position.z+=z+1;if(p.kind==='rocket'&&i===0)it.position.y=0;s.add(it);track(it);s.add(flat(8.6,11,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.13}),-7.4,.02,z))}
  const out=sign(9,3.4,(x,w,h)=>{x.fillStyle='#a63f4c';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';fit(x,'Now you build something',SER,w-80,96);x.fillText('Now you build something',w/2,140);fit(x,'Projects that fit '+p.name,CAPS,w-90,54);x.fillText('Projects that fit '+p.name,w/2,240)},100);out.position.set(0,7.4,-L-2.6);const door=grp(box(5,5,.1,M.warm,0,2.5,0),box(.4,5.2,.3,M.hi,-2.7,2.6,0),box(.4,5.2,.3,M.hi,2.7,2.6,0),box(5.8,.4,.3,M.hi,0,5.2,0));door.position.z=-L-2.7;s.add(out,door);
  s.userData={L,crane,n,back:s.userData.back};return s}

/* ---------- the doorway: the hall is drawn live through the open door, so walking in is one move with no cut ---------- */
const DOOR=15,peek=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:small?2:4}),pcam=new T.PerspectiveCamera();pcam.rotation.order='YXZ';
const pane=new T.Mesh(new T.PlaneGeometry(5.8,4.7),new T.ShaderMaterial({transparent:true,uniforms:{map:{value:peek.texture},res:{value:new T.Vector2(1,1)},o:{value:0}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D map;uniform vec2 res;uniform float o;void main(){gl_FragColor=vec4(texture2D(map,gl_FragCoord.xy/res).rgb,o);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));pane.visible=false;pane.renderOrder=-1;street.add(pane);under.push(pane);
let prep=null,portal=null,prepT=0;
const inHall=(s,v)=>v.set(s.side*(v.z-s.z),v.y,DOOR-(s.side*v.x-front)),depth=(s,v)=>s.side*v.x-front;
// Builds a hall and readies its materials and pictures ahead of time, so nothing hitches at the door.
function ready(p){if(prep?.id===p.id)return prep;if(prep){const old=new Set();prep.hall.traverse(o=>old.add(o));for(const l of[spinners,bobbers])for(let i=l.length;i--;)if(old.has(l[i]))l.splice(i,1)}
  const h=buildHall(p);prep={id:p.id,hall:h};h.updateMatrixWorld(true);h.traverse(o=>{if(o.isMesh&&o.material.map)renderer.initTexture(o.material.map)});
  try{renderer.setRenderTarget(peek);const a=renderer.compileAsync(h,cam);renderer.setRenderTarget(null);prep.wait=Promise.all([a,renderer.compileAsync(h,cam)]).catch(()=>{})}catch{renderer.setRenderTarget(null);prep.wait=Promise.resolve()}return prep}
function readySoon(p){clearTimeout(prepT);prepT=setTimeout(async()=>{if(mode==='street'&&!portal&&near===p&&!flying&&await canWalk(p.id)&&mode==='street'&&!portal)ready(p)},500)}
function look(now){const s=portal.s,b=renderer.getDrawingBufferSize(pane.material.uniforms.res.value);if(peek.width!==b.x||peek.height!==b.y)peek.setSize(b.x,b.y);
  pane.material.uniforms.o.value=calm?1:Math.min(1,(now-portal.t)/650);pcam.fov=cam.fov;pcam.aspect=cam.aspect;pcam.near=cam.near;pcam.far=cam.far;pcam.updateProjectionMatrix();inHall(s,pcam.position.copy(cam.position));pcam.rotation.set(cam.rotation.x,cam.rotation.y+s.side*Math.PI/2,cam.rotation.z);
  // the guppy swims through first: past the door it is drawn in the hall
  const thru=depth(s,fish.p)>-1.4,g=gup.g;if(thru){hall.add(g,shade);inHall(s,g.position);g.rotation.y+=s.side*Math.PI/2;inHall(s,shade.position)}else if(g.parent!==street)street.add(g,shade);
  renderer.setRenderTarget(peek);renderer.clear();renderer.render(hall,pcam);renderer.setRenderTarget(null)}
// The camera is in the doorway: carry on with the same step, in the hall's own coordinates.
function cross(){const{s,p}=portal,q=s.side*Math.PI/2;portal=null;pane.visible=false;scene=hall;mode='hall';here=p;stop=0;prep=null;inHall(s,pos);yaw+=q;py+=q;if(flying){inHall(s,flying.a.p);inHall(s,flying.b.p);flying.a.y+=q;flying.b.y+=q}
  inHall(s,fish.p);fish.h+=q;hall.add(gup.g,bub.mesh,shade);bub.clear();stamp(p.id);history.replaceState(null,'','#'+p.id);$('#leave').hidden=false;$('#jumpwrap').hidden=true;$('#hud').classList.add('inside')}

/* ---------- moving around ---------- */
let mode='street',pos=new T.Vector3(1.2,.62,9),yaw=.02,pitch=.12,vel=0,lookX=0,roll=0,kick=0,py=0,jolt=0,here=null,near=null,stop=0,flying=null,started=false,scene=street;
const sm=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const glide=t=>{const a=.3,v=1/(1-a);return t<a?v*t*t/(2*a):t>1-a?1-v*(1-t)*(1-t)/(2*a):v*(t-a/2)};
const angle=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
function fly(to,ms){return new Promise(done=>{if(calm)ms=1;flying={a:{p:pos.clone(),y:yaw,t:pitch},b:{p:new T.Vector3(...to.p),y:angle(yaw,to.y??yaw),t:to.t??0},ease:to.ease,s:performance.now(),ms,done};vel=0;lookX=0})}
const fade=on=>new Promise(r=>{const f=$('#fade');f.style.transition=`opacity ${calm?0:on?.35:.6}s`;f.style.opacity=on?1:0;setTimeout(r,calm?1:on?360:200)});
const card=(h,short)=>{const c=$('#card');c.className='tourcard'+(short?' short':'');c.innerHTML=h};
function lockedCard(p){near=p;const v=p.videos[0];card(`<h2>${esc(p.name)}</h2><p>This walk-through comes with full access. The video is always free.</p><div class="row"><a class="button rbf" href="./commerce.html">Get full access</a><a class="button" href="./company.html?c=${p.id}#tour">Watch the video</a></div><p style="margin-top:12px">Free to walk: ${FREE.map(i=>`<button class="textbutton" data-visit="${i}">${esc(places.find(x=>x.id===i).name)}</button>`).join(', ')}</p><p style="margin-top:8px"><a href="./login.html">Already a member? Sign in</a></p>`)}
function streetCard(p){near=p;if(p)readySoon(p);card(p?`<h2>${esc(p.name)} ${tag(p)}</h2><p class="where">${esc(p.what)}</p><p>${esc(p.note)}</p><div class="row"><button class="button primary" data-enter="${p.id}">Walk in</button><a class="button" href="./company.html?c=${p.id}#projects">Explore projects</a></div>`:'')}
let busy=false;
async function goTo(id){if(!await allowed())return;if(busy)return;busy=true;begin();if(mode==='hall')await leave(true);const s=spots[id];closeFilm();const d=Math.abs(pos.z-s.z);await fly({p:[0,2.6,s.z+9],y:0,t:.03},Math.min(2600,500+d*14));await fly({p:[-s.side*1.5,2.7,s.z],y:-s.side*Math.PI/2,t:.12},900);jolt=performance.now();streetCard(places.find(p=>p.id===id));busy=false}
async function enter(id){if(!await allowed())return;if(busy)return;const p=places.find(x=>x.id===id),s=spots[id];if(mode!=='street')return;if(Math.abs(pos.z-s.z)>6)await goTo(id);if(!await canWalk(id))return lockedCard(p);busy=true;card('');near=null;
  lookX=0;const r=ready(p);await Promise.race([r.wait,new Promise(d=>setTimeout(d,1500))]);hall=r.hall;hall.userData.back.visible=false;
  pane.position.set(s.side*(front-.06),2.35,s.z);pane.rotation.y=-s.side*Math.PI/2;pane.visible=true;portal={s,p,t:performance.now()};setTimeout(()=>s.want=1,calm?0:350);
  await fly({p:[s.side*(front+8),3,s.z+s.side*.6],y:-s.side*Math.PI/2+.06,t:.03,ease:glide},4300);s.want=0;hall.userData.back.visible=true;hallCard();busy=false}
function hallCard(){const p=here,n=hall.userData.n;if(stop===0)return card(`<h2>${esc(p.name)}</h2><p class="where">${esc(p.where)}</p><p>${esc(p.note)}</p><h3 style="margin-top:12px">Look for</h3><ul>${lookFor[p.kind].map(x=>`<li>${x}</li>`).join('')}</ul><div class="row"><button class="button primary" data-next>Start the tour</button></div>`);
  if(stop<=n){const v=p.videos[stop-1];return card(`<h3>${p.videos.length>1?`Stop ${stop} of ${n}`:'The tour'}</h3><p>${esc(v?v[1]:p.link[1])}</p><div class="row">${v?`<button class="button rbf" data-play="${stop-1}">Play tour</button>`:`<a class="button rbf" href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>`}<button class="button" data-next>${stop<n?'Next stop':'Finish'}</button></div>`,true)}
  card(`<h2>Your turn</h2><p>You saw how ${esc(p.name)} does it. Now build something that fits. There are ${AERO?'four':'three'} project ideas for this place.</p><div class="row"><a class="button rbf" href="./company.html?c=${p.id}#projects">Explore projects</a><button class="button" data-out>Visit another</button></div>`)}
const filmDist=s=>{const hf=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect);return Math.min(23,Math.max(s.W/2/Math.tan(hf/2)*1.06,s.h/2/Math.tan(cam.fov*Math.PI/360)*1.5))};
async function next(d=1){if(busy||mode!=='hall')return;const n=hall.userData.n,t=Math.max(0,Math.min(n+1,stop+d));if(t===stop)return;busy=true;closeFilm();card('');stop=t;
  if(stop===0)await fly({p:[.6,3,7],y:.06,t:.03},1300);
  else if(stop<=n){const s=screens[stop-1];const x=12.4-filmDist(s);await fly({p:[-.4,2.8,s.z+8],y:.35,t:0},1500);await fly({p:[Math.max(-10.5,x),4.6,s.z],y:-Math.PI/2,t:portrait()?-.0:-.03},1300)}
  else await fly({p:[0,3,-hall.userData.L+9],y:0,t:.05},1700);hallCard();busy=false}
async function leave(quiet){closeFilm();card('');await fade(true);const id=here.id,s=spots[id];mode='street';scene=street;hall=null;screens=[];prep=null;spinners.length=0;bobbers.length=0;street.traverse(c=>{if(c.userData.spin)spinners.push(c);if(c.userData.bob)bobbers.push(c)});pos.set(-s.side*1.5,2.7,s.z);yaw=-s.side*Math.PI/2;pitch=.12;here=null;$('#leave').hidden=true;$('#jumpwrap').hidden=false;$('#hud').classList.remove('inside');history.replaceState(null,'',location.pathname+location.search);if(!quiet)streetCard(places.find(p=>p.id===id));await fade(false)}
const portrait=()=>cam.aspect<.9;
function play(i){const v=here.videos[i],f=$('#film');if(!canEmbed){open(yt(v[0]),'_blank','noopener');return}f.hidden=false;f.innerHTML=`<iframe title="${esc(v[1])}" src="https://www.youtube-nocookie.com/embed/${v[0]}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; gyroscope; accelerometer" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="${yt(v[0])}" target="_blank" rel="noopener">Not playing? Open on YouTube</a>`;f.dataset.i=i;delete f.dataset.w;placeFilm()}
function closeFilm(){const f=$('#film');f.hidden=true;f.innerHTML='';delete f.dataset.w}
// Pins the player to the four corners of the TV, so it sits flat on the screen however you look around.
function placeFilm(){const f=$('#film');if(f.hidden||mode!=='hall')return;const s=screens[+f.dataset.i];if(!s)return;cam.updateMatrixWorld();const w=world.clientWidth,h=world.clientHeight,V=new T.Vector3(),q=[[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,k])=>{V.set(12.42,5.1+u*s.h/2,s.z+k*s.W/2).project(cam);return[(V.x+1)/2*w,(1-V.y)/2*h,V.z]});
  const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);if(!f.dataset.w||!flying&&Math.abs(D(q[0],q[1])/f.dataset.w-1)>.12){f.dataset.w=Math.max(200,Math.round(D(q[0],q[1])));f.dataset.h=Math.round(f.dataset.w*s.h/s.W)}
  const W=+f.dataset.w,H=+f.dataset.h,[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,n=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/n,k=(dx1*dy3-dx3*dy1)/n;
  const m=[(x1-x0+g*x1)/W,(y1-y0+g*y1)/W,0,g/W,(x3-x0+k*x3)/H,(y3-y0+k*y3)/H,0,k/H,0,0,1,0,x0,y0,0,1];f.style.cssText=`left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;transform:matrix3d(${m.map(v=>+v.toFixed(9)).join(',')})`}
function begin(){if(started)return;started=true;$('#start').classList.add('off');$('#hud').hidden=false;count()}

/* ---------- controls ---------- */
const walk=v=>{if(flying||busy)return;if(mode==='street')vel+=v;else if(Math.abs(v)>.02&&performance.now()-(walk.t||0)>900){walk.t=performance.now();next(v>0?1:-1)}};
// Walking the street needs a free account. No payment.
async function allowed(){if((await account()).signedIn)return true;const s=$('#start');s.classList.remove('off');s.innerHTML=`<h1>Make a free account<br><em>to walk in</em></h1><p>No card. No payment. Your free tours are yours to keep.</p><a class="button rbf big" href="./login.html?mode=signup&next=tours">Create my free account</a><small>Already have one? <a href="./login.html?next=tours">Sign in</a></small>`;s.querySelector('a').focus({preventScroll:true});world.scrollIntoView({block:'start'});return false}
$('#go').onclick=async()=>{if(!await allowed())return;begin();busy=true;kick=calm?0:-24;await fly({p:[0,2.6,-9],y:0,t:.05},2200);busy=false};
world.addEventListener('wheel',e=>{if(!started||e.ctrlKey)return;if(mode==='street'&&pos.z<-len+GAP-8&&e.deltaY>0)return;e.preventDefault();walk(e.deltaY*.0011)},{passive:false});
let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(!started||flying)return;lookX=Math.max(-1.7,Math.min(1.7,lookX+dx*.0045));if(mode==='street'&&e.pointerType==='touch')walk(-dy*.0035)});
canvas.addEventListener('pointerup',e=>{if(drag&&drag.m<8&&started&&!busy){const r=canvas.getBoundingClientRect(),q=new T.Raycaster();q.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);if(q.intersectObject(gup.g,true).length)fish.poke=performance.now();else if(mode==='street'){const h=q.intersectObjects(hit)[0];if(h){const id=h.object.userData.id;near?.id===id&&Math.abs(pos.z-spots[id].z)<2?enter(id):goTo(id)}}else{const h=q.intersectObjects(screens.map(s=>s.mesh))[0];if(h&&stop===h.object.userData.film+1&&here.videos.length)play(h.object.userData.film);else if(h)next()}}drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
const keys={};addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||!started||world.getBoundingClientRect().bottom<120)return;if(/^Arrow|^[wasd]$/i.test(e.key)){keys[e.key.toLowerCase()]=1;e.preventDefault();if(mode==='hall'&&!e.repeat){if(/up|right|w|d$/i.test(e.key))next();else next(-1)}}if(e.key==='Enter'&&near&&e.target===document.body)enter(near.id);if(e.key==='Escape'&&mode==='hall'&&!busy)leave()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
for(const[id,v]of[['#fwd',1],['#back',-1]]){const b=$(id);let t;const on=e=>{e.preventDefault();if(mode==='hall')return next(v);t=setInterval(()=>walk(v*.05),30)};b.addEventListener('pointerdown',on);for(const k of['pointerup','pointerleave','pointercancel'])b.addEventListener(k,()=>clearInterval(t));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')mode==='hall'?next(v):walk(v*.8)})}
$('#jump').onchange=e=>{if(e.target.value)goTo(e.target.value);e.target.value='';e.target.blur()};$('#leave').onclick=()=>{if(!busy)leave()};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(b=q('[data-enter]'))enter(b.dataset.enter);else if(q('[data-next]'))next();else if(b=q('[data-play]'))play(+b.dataset.play);else if(q('[data-out]')&&!busy)leave();else if(b=q('[data-visit]')){world.scrollIntoView({behavior:calm?'auto':'smooth'});goTo(b.dataset.visit).then(()=>enter(b.dataset.visit))}});

/* ---------- your guide: the guppy swims ahead of you ---------- */
const gup=makeGuppy(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.36,metalness:.05,clearcoat:.8,clearcoatRoughness:.2,side:T.DoubleSide})),bub=makeBubbles(64),shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x1a0408,transparent:true,opacity:.34,depthWrite:false}));shade.rotation.x=-Math.PI/2;
const fish={p:new T.Vector3(0,1.6,2),v:0,h:Math.PI/2,rest:0,ph:0,b:0,poke:-1e9,roll:0},FT=new T.Vector3(),FO=new T.Vector3();
const near2=(a,b)=>a-Math.round((a-b)/(Math.PI*2))*Math.PI*2; // the angle a, written so it is the short way round from b
function guide(dt,now){const inside=mode==='hall';if(gup.g.parent!==scene&&!portal){scene.add(gup.g,bub.mesh,shade);bub.clear();fish.rest=0;fish.snap=1}
  const a=yaw+lookX*.65,wait=!started&&!inside,D=inside?4.7:wait?(small?13:10):small?6.8:5.8,side=inside?-1.5:wait?(small?-2.6:3.6):0,E=wait?cam.position:pos;const tv=inside&&stop>0&&stop<=hall.userData.n&&!flying;FT.set(E.x-Math.sin(a)*D+Math.cos(a)*side,Math.max(1.25,E.y-(tv?2.15:.95)),E.z-Math.cos(a)*D-Math.sin(a)*side);FT.x+=Math.sin(now/900)*.32*Math.cos(a);FT.z-=Math.sin(now/900)*.32*Math.sin(a);
  FO.copy(fish.p);if(fish.snap||fish.p.distanceTo(FT)>16){fish.p.copy(FT);FO.copy(FT);fish.snap=0}else{fish.p.lerp(FT,1-Math.exp(-dt*5));const g=fish.p.distanceTo(FT);if(g>2.4)fish.p.lerp(FT,1-2.4/g)}const dx=fish.p.x-FO.x,dz=fish.p.z-FO.z,sp=dt>0?Math.hypot(dx,dz)/dt:0;fish.v+=(sp-fish.v)*Math.min(1,dt*6);
  // It always points the way you are going: into the screen for forward, round to face you for back. It keeps that direction when you stop.
  const ahead=dt>0?(-dx*Math.sin(a)-dz*Math.cos(a))/dt:0;fish.go=(fish.go||0)+(ahead-(fish.go||0))*Math.min(1,dt*10);if(fish.v>1.1)fish.rest=0;else fish.rest+=dt;
  const drive=flying?-(flying.b.p.x-flying.a.p.x)*Math.sin(a)-(flying.b.p.z-flying.a.p.z)*Math.cos(a):mode==='street'?vel*40:fish.go;if(wait||drive>.4)fish.dir=1;else if(drive<-.4)fish.dir=-1;const sway=sp>.4?Math.max(-.3,Math.min(.3,((dx*Math.cos(a)-dz*Math.sin(a))/dt)*.06)):0;
  let h=a+(fish.dir<0?-1:1)*Math.PI/2-sway*(fish.dir<0?-1:1);if(wait)h-=.45;else if(inside&&fish.v>1.6&&Math.abs(fish.go)<fish.v*.45)h=Math.atan2(-dz,dx);
  const spin=Math.max(0,1-(now-fish.poke)/900);h=near2(h,fish.h);const turn=(h-fish.h)*Math.min(1,dt*7.5);fish.h+=turn;fish.roll+=(Math.max(-.5,Math.min(.5,turn/Math.max(dt,.004)*.16))-fish.roll)*Math.min(1,dt*5);
  fish.ph+=dt*(.75+Math.min(1.5,fish.v*.11)+spin*2);const k=inside?.30:.40,g=gup.g;g.position.copy(fish.p);g.position.y+=calm?0:Math.sin(now/620)*.11+Math.sin(spin*Math.PI)*.7;g.scale.setScalar(k);g.rotation.order='YXZ';g.rotation.set(fish.roll,fish.h+spin*spin*Math.PI*4,Math.sin(now/800)*.06);gup.tick(calm?.3:fish.ph,Math.min(1.35,.8+fish.v*.05));
  shade.position.set(fish.p.x,inside?.03:.14,fish.p.z);shade.scale.set(k*1.5,k*1.5,1);
  fish.b-=dt;gup.open(Math.max(0,.34-Math.abs(fish.b-.02)*3.2)+spin*.6);if(!calm&&fish.b<0){fish.b=spin>0?.03:fish.v>1.1?.13+Math.random()*.1:.34+Math.random()*.35;const c=Math.cos(g.rotation.y),n=-Math.sin(g.rotation.y);for(let i=0;i<(fish.rest>1?2:1);i++)bub.emit(g.position.x+c*k*2,g.position.y+k*.1,g.position.z+n*k*2,k*.42,c*1.3,.1,n*1.3,2.4)}bub.tick(dt)}

/* ---------- drawing ---------- */
let baseFov=60;function size(){const w=world.clientWidth,h=world.clientHeight;renderer.setSize(w,h,false);{const b=renderer.getDrawingBufferSize(new T.Vector2());rd.u.res.value.copy(b);const k=small?.42:.5;mirror.setSize(Math.max(8,b.x*k|0),Math.max(8,b.y*k|0))}cam.aspect=w/h;baseFov=Math.min(88,Math.max(56,2*Math.atan(Math.tan(33*Math.PI/180)/cam.aspect)*180/Math.PI));cam.fov=baseFov;cam.updateProjectionMatrix();if(mode==='hall'&&stop>0&&stop<=hall.userData.n&&!flying){pos.x=Math.max(-10.5,12.4-filmDist(screens[stop-1]))}}
new ResizeObserver(size).observe(world);size();
let last=performance.now(),lastT=last,t00=last,slow=16,visible=true;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(world);
let stride=0;
function frame(now){const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  if(flying){const f=flying,k=Math.max(0,Math.min(1,(now-f.s)/f.ms)),e=(f.ease||sm)(k);pos.lerpVectors(f.a.p,f.b.p,e);yaw=f.a.y+(f.b.y-f.a.y)*e;pitch=f.a.t+(f.b.t-f.a.t)*e;if(k>=1){flying=null;f.done()}}
  else if(mode==='street'&&started&&!portal){const u=(keys.arrowup||keys.w?1:0)-(keys.arrowdown||keys.s?1:0);if(u)vel+=u*dt*1.1;const t=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);if(t)lookX-=t*dt*1.6;vel*=Math.pow(.02,dt);
    if(Math.abs(vel)>.004){pos.z=Math.max(-len+GAP-10,Math.min(24,pos.z-vel*dt*62));pos.x+=(0-pos.x)*Math.min(1,dt*3);yaw+=(angle(yaw,0)-yaw)*Math.min(1,dt*3);pitch+=(.05-pitch)*dt*3;if(!drag)lookX*=Math.pow(.25,dt);let best=null,bd=99;for(const p of places){const d=Math.abs(pos.z-11-spots[p.id].z)+(spots[p.id].side*-(yaw+lookX)<0?1:0);if(d<bd){bd=d;best=p}}if(best&&bd<11&&best!==near&&!busy)streetCard(best)}}
  if(portal&&depth(portal.s,pos)>-.3)cross();
  for(const d of doors){const w=d.want?1:0;if(d.open!==w){d.open+=Math.sign(w-d.open)*Math.min(Math.abs(w-d.open),dt*1.9);const e=sm(d.open)*2.6;d.dl.position.x=-1.4-e;d.dr.position.x=1.4+e}}
  if(!calm){for(const s of spinners)s.userData.axis==='y'?s.rotation.y+=s.userData.spin*dt:s.rotation.z+=s.userData.spin*dt;for(const b of bobbers)b.position.y=3.2+Math.sin(now/700)*.22;if(hall)hall.userData.crane.position.z=-hall.userData.L/2+Math.sin(now/5200)*hall.userData.L*.34}
  const idle=!started&&!calm,walkk=stride+=(Math.min(1,Math.abs(vel)*6+(flying?.6:0))-stride)*Math.min(1,dt*5);cam.position.copy(pos);if(!calm){cam.position.y+=Math.sin(now/115)*.035*walkk;cam.position.x+=Math.cos(now/230)*.03*walkk}
  const turn=(yaw+lookX-py)/Math.max(dt,.004);py=yaw+lookX;roll+=((calm?0:Math.max(-.12,Math.min(.12,turn*.055))+(idle?-.10:0))-roll)*Math.min(1,dt*4);kick*=Math.pow(.035,dt);
  // hit-stop: four frames of shake when you land in front of a door
  const jt=(now-jolt)/1000,jk=calm||jt>.28?0:(1-jt/.28)*.05;
  if(idle){cam.position.z-=Math.min(14,(now-t00)/1000*.55);cam.position.y+=Math.min(1.2,(now-t00)/1000*.05)}
  cam.rotation.set(pitch+Math.sin(now/17)*jk*.3,yaw+lookX+(idle?Math.sin(now/3800)*.07:0),roll+Math.sin(now/21)*jk*.4);const fv=baseFov+kick+walkk*(calm?0:2.5);if(Math.abs(cam.fov-fv)>.02){cam.fov=fv;cam.updateProjectionMatrix()}
  guide(dt,now);
  if(visible){if(!portal)slow=slow*.95+Math.min(200,now-lastT)*.05;if(!portal&&(slow>36&&detail>-1&&now-t00>2500+(1-detail)*900||slow>120&&detail>-1&&now-t00>900)){detail=slow>120?-1:detail-1;slow=20;renderer.setPixelRatio(detail>0?1.15:detail?.6:.9);size()}if(mode==='street'){cam.updateMatrixWorld();live(now);if(portal)look(now)}renderer.render(scene,cam);placeFilm()}lastT=now;requestAnimationFrame(frame)}
Promise.race([Promise.all([document.fonts.load('850 40px Anybody')]),new Promise(r=>setTimeout(r,1500))]).then(()=>requestAnimationFrame(frame));
const want=()=>{const id=location.hash.slice(1);if(spots[id]&&here?.id!==id)goTo(id).then(()=>enter(id))};addEventListener('hashchange',want);want();
const goBtn=$('#go');account().then(a=>{goBtn.disabled=false;goBtn.textContent=a.signedIn?'Start walking':'Start free'});globalThis.__tour={get detail(){return detail},set detail(v){detail=v},frame,sun,far,jet,cam,renderer,goTo,enter,next,play,leave,get busy(){return busy},get mode(){return mode},pos};
}
