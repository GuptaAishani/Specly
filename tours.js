import * as T from './vendor/three.module.min.js';
import {places,kinds,lookFor,sampleNames} from './tours-data.js';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const yt=id=>`https://www.youtube.com/watch?v=${id}`;
// Videos can only play inside the page on a normal website, so a preview opens YouTube instead.
const canEmbed=/github\.io$|specly/.test(location.hostname)||location.search.includes('embed');
const home=/github\.io$|localhost|specly/.test(location.hostname)?'./':'https://guptaaishani.github.io/Specly/';
if(home!=='./')document.querySelectorAll('a[href^="./"]').forEach(a=>{if(!a.getAttribute('href').includes('tours'))a.href=home+a.getAttribute('href').slice(2)});
let seen=[];try{seen=JSON.parse(localStorage.getItem('specly-tour-stamps')||'[]')}catch{}
const stamp=id=>{if(!seen.includes(id)){seen.push(id);try{localStorage.setItem('specly-tour-stamps',JSON.stringify(seen))}catch{}}count()};
const count=()=>$('#stamps').textContent=`${seen.length} of ${places.length} visited`;

/* ---------- the list under the street ---------- */
$('#groups').innerHTML=Object.entries(kinds).map(([k,label])=>`<div class="group"><h3>${label}</h3><div>${places.filter(p=>p.kind===k).map(p=>`<div class="place"><strong>${esc(p.name)}</strong><span>${esc(p.what)}, ${esc(p.where)}</span><button class="button small" data-visit="${p.id}">Walk in</button><div class="vids">${p.videos.map(([id,t])=>`<a href="${yt(id)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}${p.link?`<a href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>`:''}</div></div>`).join('')}</div></div>`).join('');
$('#jump').innerHTML='<option value="">Pick a company</option>'+Object.entries(kinds).map(([k,l])=>`<optgroup label="${l}">${places.filter(p=>p.kind===k).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>`).join('');

/* ---------- 3D setup ---------- */
const canvas=$('#scene'),world=$('#world'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true})}catch{}
if(!renderer){world.style.display='none'}else{
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const cam=new T.PerspectiveCamera(60,1,.1,900);cam.rotation.order='YXZ';
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,metalness:.05,...o}),glow=(c,i=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),toneMapped:i>1});
const M={ink:mat(0x1b1b1d),steel:mat(0xb9bfc6,{metalness:.75,roughness:.32}),white:mat(0xf1f1ec,{roughness:.45}),hi:mat(0xf3e53d,{roughness:.5}),red:mat(0xd7261e),gold:mat(0xd9a531,{metalness:.8,roughness:.35}),dark:mat(0x2c2f36,{metalness:.4,roughness:.5}),glass:new T.MeshStandardMaterial({color:0x9fd0e8,metalness:.1,roughness:.08,transparent:true,opacity:.38}),panel:mat(0x20356e,{metalness:.5,roughness:.3}),lit:glow(0xffe2a0),warm:glow(0xfff0c9,1.6)};
const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o};
const cyl=(a,b,h,m,x=0,y=0,z=0,s=28)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,s),m);o.position.set(x,y,z);return o};
const lathe=(pts,m,s=36)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),s),m);
const grp=(...a)=>{const g=new T.Group();g.add(...a);return g};
const sign=(w,h,draw,scale=100)=>{const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const x=c.getContext('2d');draw(x,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}))};
const fit=(x,text,font,max,size)=>{do{x.font=font.replace('$',size)}while(x.measureText(text).width>max&&(size-=2)>10);return size};
const wrap=(x,text,max)=>{const out=[];let l='';for(const w of text.split(' ')){if(x.measureText(l+w).width>max&&l){out.push(l.trim());l=''}l+=w+' '}out.push(l.trim());return out};
const CAPS='800 $px Montserrat, Arial, sans-serif',SER='italic 400 $px "Instrument Serif", Georgia, serif';

/* ---------- hardware models (generic shapes, not real products) ---------- */
const nozzle=(r,m=M.steel)=>{const o=lathe([[r*.35,0],[r*.3,-r*.35],[r*.55,-r*.9],[r*.85,-r*1.6],[r,-r*2.2]],m);o.material=m.clone();o.material.side=T.DoubleSide;return o};
function rocket(h=26,r=1.5){const g=grp(cyl(r,r,h*.62,M.white,0,h*.31+2),cyl(r+.02,r+.02,h*.05,M.ink,0,h*.62+1.6),cyl(r,r,h*.16,M.white,0,h*.73+1.4));
  const nose=lathe([[r,0],[r*.96,h*.05],[r*.72,h*.12],[r*.35,h*.175],[0,h*.2]],M.white);nose.position.y=h*.81+1.4;g.add(nose);const band=cyl(r+.03,r+.03,.5,M.hi,0,h*.5);g.add(band);
  for(let i=0;i<4;i++){const f=box(.12,3,1.6,M.ink,0,3.2,r+.6),p=new T.Group();p.add(f);p.rotation.y=i*Math.PI/2;g.add(p)}
  for(let i=0;i<7;i++){const n=nozzle(r*.3);const a=i*Math.PI/3;n.position.set(i?Math.cos(a)*r*.6:0,2,i?Math.sin(a)*r*.6:0);g.add(n)}return g}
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

/* ---------- outside: the street at dusk ---------- */
const street=new T.Scene();street.fog=new T.Fog(0xb9766a,40,260);
const sky=new T.Mesh(new T.SphereGeometry(600,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5);}void main(){float y=max(p.y,0.);vec3 c=mix(vec3(.95,.55,.36),vec3(.42,.30,.50),smoothstep(0.,.22,y));c=mix(c,vec3(.07,.10,.24),smoothstep(.15,.62,y));vec2 g=floor(p.xz/(p.y+.2)*130.);c+=step(.9965,h(g))*smoothstep(.2,.5,y)*.8;gl_FragColor=vec4(pow(c,vec3(1.0)),1.);}'}));street.add(sky);
street.add(new T.HemisphereLight(0xbfc4ff,0x6b4a3a,1.5));const sun=new T.DirectionalLight(0xffb27a,2.6);sun.position.set(-60,38,-120);street.add(sun);const fill=new T.DirectionalLight(0xaab8ff,.9);fill.position.set(40,40,80);street.add(fill);
const GAP=30,front=17,len=Math.ceil(places.length/2)*GAP;
const flat=(w,d,m,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);return o};
street.add(flat(900,900+len,mat(0x4b4a4a),0,-.03,-len/2),flat(13,len+140,mat(0x2a2b30),0,0,-len/2+20),flat(9,len+140,mat(0x8d8880),-11.2,.02,-len/2+20),flat(9,len+140,mat(0x8d8880),11.2,.02,-len/2+20));
{const n=Math.floor((len+100)/7),im=new T.InstancedMesh(new T.BoxGeometry(.28,.02,3),M.hi,n),o=new T.Matrix4();for(let i=0;i<n;i++)im.setMatrixAt(i,o.makeTranslation(0,.03,30-i*7));street.add(im)}
const doors=[],spots={},spinners=[],bobbers=[],hit=[];
const track=o=>o.traverse(c=>{if(c.userData.spin)spinners.push(c);if(c.userData.bob)bobbers.push(c)});
const tones=[0xd8d4ca,0x3b3f49,0xb5563a,0xe8e6df,0x52607a,0xc9b458];
const winMat=[0,1].map(k=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle=k?'#23262e':'#1d2129';x.fillRect(0,0,256,128);for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.fillStyle=(i*7+j*13+k*5)%5<3?`rgba(255,${205+(i*j*7)%35},${130+(i*11)%50},1)`:'#39404d';x.fillRect(i*32+3,j*32+4,26,24)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t});
places.forEach((p,i)=>{const side=i%2?1:-1,z=-Math.floor(i/2)*GAP-14,g=new T.Group(),tone=mat(tones[(i*5+(i>>2))%tones.length]),h={rocket:14,nasa:20,aircraft:10,station:10,satellite:8.5,engine:9,drone:7.5}[p.kind]+(i%3),W=24,D=20;
  g.add(box(W,h,D,tone,0,h/2,-D/2),box(W+.8,.6,D+.8,M.ink,0,h+.2,-D/2));
  if(p.kind==='aircraft'||p.kind==='station'){const r=cyl(W/2,W/2,D,tone,0,h,-D/2,40);r.rotation.x=Math.PI/2;r.scale.z=.34;g.add(r)}
  const wt=winMat[i%2].clone();wt.repeat.set(2,Math.max(1,Math.round((h-7)/3)));wt.needsUpdate=true;if(h>9.5){const wm=new T.MeshBasicMaterial({map:wt});const w=new T.Mesh(new T.PlaneGeometry(W-3,h-8.2),wm);w.position.set(0,6.9+(h-8.2)/2,.03);g.add(w)}
  for(const x of[-8.4,8.4]){const w=box(5,3.4,.1,M.lit,x,2.2,.02);g.add(w,box(.12,3.4,.14,M.ink,x,2.2,.03),box(5.3,.18,.3,M.ink,x,.45,.1))}
  // entrance: yellow frame, lit lobby, two sliding glass doors
  g.add(box(.5,4.9,1.4,M.hi,-3.1,2.45,.6),box(.5,4.9,1.4,M.hi,3.1,2.45,.6),box(6.7,.6,1.9,M.hi,0,5.1,.75),box(5.8,4.7,.1,M.warm,0,2.35,-.02));
  const dl=box(2.75,4.6,.09,M.glass,-1.4,2.3,.35),dr=box(2.75,4.6,.09,M.glass,1.4,2.3,.35);for(const d of[dl,dr])d.add(box(.09,4.6,.14,M.ink,-1.35),box(.09,4.6,.14,M.ink,1.35),box(.1,1,.2,M.steel,d===dl?1.05:-1.05,0,.1));g.add(dl,dr);
  const nm=sign(15,2.1,(x,w,hh)=>{x.fillStyle='#141414';x.fillRect(0,0,w,hh);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#fff';fit(x,p.name,CAPS,w-90,118);x.fillText(p.name,w/2,hh/2+4)},80);nm.position.set(0,6.7,1.75);g.add(nm);
  const m=model[p.kind]();if(p.kind==='rocket'||p.kind==='nasa'){m.scale.setScalar(.62);m.position.set(9.4,.2,6.6);g.add(cyl(1.9,2.1,.5,M.ink,9.4,.25,6.6))}else{m.scale.multiplyScalar(p.kind==='aircraft'?.78:.8);m.position.set(8.9,0,6.2);m.rotation.y=p.kind==='aircraft'?.7:-.5}g.add(m);track(m);
  for(const x of[-10.6,-6]){const t=cyl(.16,.2,1.6,mat(0x4a3527),x,.8,6.4,8),l=new T.Mesh(new T.IcosahedronGeometry(1.35,1),mat(0x46584a,{flatShading:true}));l.position.set(x,2.7,6.4);l.scale.y=1.25;g.add(t,l)}
  g.position.set(side*front,0,z);g.rotation.y=-side*Math.PI/2;street.add(g);const pick=box(W,h,1,new T.MeshBasicMaterial({visible:false}),0,h/2,.6);pick.userData.id=p.id;g.add(pick);hit.push(pick);
  spots[p.id]={side,z,dl,dr,open:0};doors.push(spots[p.id])});
for(let i=0;i<len/GAP*2+4;i++){const s=i%2?1:-1,z=-Math.floor(i/2)*GAP+1;street.add(cyl(.09,.13,6.4,M.ink,s*7.6,3.2,z,8),box(1.9,.12,.3,M.ink,s*6.8,6.35,z),box(1.1,.08,.26,M.warm,s*6.3,6.27,z))}
{const hill=mat(0x3a3049,{flatShading:true});for(let i=0;i<34;i++){const a=i/34*Math.PI*2,r=330+((i*53)%60),m=new T.Mesh(new T.ConeGeometry(60+(i*37)%50,34+(i*29)%46,5),hill);m.position.set(Math.cos(a)*r,2,Math.sin(a)*(r+len/2)-len/2);m.rotation.y=i;street.add(m)}}
{const arch=grp(box(.8,9,.8,M.ink,-8,4.5,0),box(.8,9,.8,M.ink,8,4.5,0));const s=sign(17.4,3,(x,w,h)=>{x.fillStyle='#f3e53d';x.fillRect(0,0,w,h);x.fillStyle='#141414';x.textAlign='center';x.textBaseline='middle';fit(x,'Aerospace Avenue',SER,w-120,230);x.fillText('Aerospace Avenue',w/2,h/2+8)},70);s.position.set(0,9,.45);arch.add(s,box(17.4,3,.5,M.ink,0,9,.1));arch.position.z=6;street.add(arch)}

/* ---------- inside: a hall built for whichever company you enter ---------- */
let hall=null,screens=[];
function buildHall(p){
  const s=new T.Scene();s.background=new T.Color(0x24262c);s.fog=new T.Fog(0x24262c,40,120);const n=Math.max(1,p.videos.length),L=26+n*20,H=12,cx=0;
  s.add(new T.HemisphereLight(0xffffff,0x8b8371,1.7));const k=new T.DirectionalLight(0xfff1d0,1.7);k.position.set(12,30,10);s.add(k);
  const fl=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#b3b1a9';x.fillRect(0,0,256,256);x.strokeStyle='#9b9991';x.lineWidth=3;x.strokeRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,L/4);return new T.MeshStandardMaterial({map:t,roughness:.35,metalness:.1})})();
  s.add(flat(26,L+20,fl,cx,0,-L/2+6),box(.4,H,L+20,mat(0xe4e2da),13,H/2,-L/2+6),box(.4,H,L+20,mat(0xd9d6cc),-13,H/2,-L/2+6),box(26,H,.4,mat(0x2e3138),0,H/2,-L-3),box(26,H,.4,mat(0xe4e2da),0,H/2,15));
  s.add(box(.06,.7,L+20,M.hi,12.75,.35,-L/2+6),box(.06,.7,L+20,M.hi,-12.75,.35,-L/2+6));for(const x of[-3.3,2.7])s.add(flat(.18,L+8,M.hi,x,.015,-L/2+4));
  for(let z=8;z>-L;z-=6){s.add(box(26,.45,.45,M.ink,0,H-.6,z),box(8,.1,.5,M.warm,4,H-.95,z),box(8,.1,.5,M.warm,-7,H-.95,z));const b=cyl(.07,.07,26,M.steel,0,H-1.7,z,6);b.rotation.z=Math.PI/2;s.add(b)}
  const crane=grp(box(24,.9,1.1,M.hi,0,H-2.4,0),box(1.4,1,1.5,M.red,-7,H-3.2,0),cyl(.03,.03,2,M.ink,-7,H-4.6,0,6));crane.userData.crane=L;s.add(crane);
  const welcome=sign(11,4.2,(x,w,h)=>{x.fillStyle='#f3e53d';x.fillRect(0,0,w,h);x.fillStyle='#141414';x.textBaseline='alphabetic';fit(x,'Welcome to',SER,w,120);x.fillText('Welcome to',56,150);fit(x,p.name,CAPS,w-110,130);x.fillText(p.name,56,290);x.font='600 40px "Instrument Sans", Arial';x.fillText(p.what,58,366)},100);welcome.position.set(12.7,4.3,-4);welcome.rotation.y=-Math.PI/2;s.add(welcome);
  const items={rocket:[()=>{const r=rocket(20,1.7);r.rotation.x=-Math.PI/2;r.position.set(0,2.9,11);return grp(r,box(4.6,1.3,.5,M.hi,0,.65,6),box(4.6,1.3,.5,M.hi,0,.65,-3))},engine,()=>rocket(9.6,1)],station:[module,sat,rover],satellite:[sat,()=>{const g=sat();g.scale.setScalar(1.25);return g},engine],aircraft:[()=>{const g=plane(.78);return g},jetEngine,()=>plane(.62)],engine:[engine,jetEngine,engine],drone:[drone,()=>{const d=drone();d.scale.setScalar(1.5);return d},jetEngine],nasa:[rover,engine,()=>rocket(9.6,1.1)]}[p.kind];
  screens=[];for(let i=0;i<n;i++){const z=-20-i*20,v=p.videos[i],W=12.8,h=7.2;
    s.add(box(.5,h+.7,W+.7,M.ink,12.75,5.1,z));const sc=sign(W,h,(x,w,hh)=>{x.fillStyle='#141414';x.fillRect(0,0,w,hh);x.fillStyle='#f3e53d';x.beginPath();x.arc(w/2,hh*.36,76,0,7);x.fill();x.fillStyle='#141414';x.beginPath();x.moveTo(w/2-22,hh*.36-36);x.lineTo(w/2+42,hh*.36);x.lineTo(w/2-22,hh*.36+36);x.fill();x.fillStyle='#fff';x.textAlign='center';const t=v?v[1]:p.link[1];x.font=SER.replace('$',74);wrap(x,t,w-160).forEach((l,j)=>x.fillText(l,w/2,hh*.68+j*78))},90);sc.position.set(12.45,5.1,z);sc.rotation.y=-Math.PI/2;sc.userData.film=i;s.add(sc);screens.push({mesh:sc,z,W,h,video:v});
    const it=items[i%items.length]();it.position.x+=-7.4;it.position.z+=z+1;if(p.kind==='rocket'&&i===0)it.position.y=0;s.add(it);track(it);s.add(flat(8.6,11,new T.MeshBasicMaterial({color:0,transparent:true,opacity:.13}),-7.4,.02,z))}
  const out=sign(9,3.4,(x,w,h)=>{x.fillStyle='#d7261e';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';fit(x,'Now you build something',SER,w-80,96);x.fillText('Now you build something',w/2,140);fit(x,sampleNames[p.sample],CAPS,w-90,54);x.fillText(sampleNames[p.sample],w/2,240)},100);out.position.set(0,7.4,-L-2.6);const door=grp(box(5,5,.1,M.warm,0,2.5,0),box(.4,5.2,.3,M.hi,-2.7,2.6,0),box(.4,5.2,.3,M.hi,2.7,2.6,0),box(5.8,.4,.3,M.hi,0,5.2,0));door.position.z=-L-2.7;s.add(out,door);
  s.userData={L,crane,n};return s}

/* ---------- moving around ---------- */
let mode='street',pos=new T.Vector3(0,2.6,4),yaw=0,pitch=.04,vel=0,lookX=0,here=null,near=null,stop=0,flying=null,started=false,scene=street;
const sm=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const angle=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
function fly(to,ms){return new Promise(done=>{if(calm)ms=1;flying={a:{p:pos.clone(),y:yaw,t:pitch},b:{p:new T.Vector3(...to.p),y:angle(yaw,to.y??yaw),t:to.t??0},s:performance.now(),ms,done};vel=0;lookX=0})}
const fade=on=>new Promise(r=>{const f=$('#fade');f.style.transition=`opacity ${calm?0:on?.35:.6}s`;f.style.opacity=on?1:0;setTimeout(r,calm?1:on?360:200)});
const card=(h,short)=>{const c=$('#card');c.className='tourcard'+(short?' short':'');c.innerHTML=h};
function streetCard(p){near=p;card(p?`<h2>${esc(p.name)}</h2><p class="where">${esc(p.what)}</p><p>${esc(p.note)}</p><div class="row"><button class="button primary" data-enter="${p.id}">Walk in</button></div>`:'')}
let busy=false;
async function goTo(id){if(busy)return;busy=true;begin();if(mode==='hall')await leave(true);const s=spots[id];closeFilm();const d=Math.abs(pos.z-s.z);await fly({p:[0,2.6,s.z+9],y:0,t:.03},Math.min(2600,500+d*14));await fly({p:[-s.side*1.5,2.7,s.z],y:-s.side*Math.PI/2,t:.12},900);streetCard(places.find(p=>p.id===id));busy=false}
async function enter(id){if(busy)return;const p=places.find(x=>x.id===id),s=spots[id];if(mode!=='street')return;if(Math.abs(pos.z-s.z)>6)await goTo(id);busy=true;card('');near=null;
  await fly({p:[s.side*6,2.5,s.z],y:-s.side*Math.PI/2,t:.03},900);s.want=1;await new Promise(r=>setTimeout(r,calm?1:420));const f=fly({p:[s.side*(front+.6),2.5,s.z],y:-s.side*Math.PI/2,t:0},1300);setTimeout(()=>fade(true),calm?0:850);await f;await fade(true);
  hall=buildHall(p);scene=hall;mode='hall';here=p;stop=0;pos.set(0,2.7,12);yaw=0;pitch=0;s.want=0;stamp(p.id);history.replaceState(null,'','#'+p.id);$('#leave').hidden=false;$('#jumpwrap').hidden=true;$('#hud').classList.add('inside');fade(false);
  await fly({p:[.6,3,7],y:.06,t:.03},2300);hallCard();busy=false}
function hallCard(){const p=here,n=hall.userData.n;if(stop===0)return card(`<h2>${esc(p.name)}</h2><p class="where">${esc(p.where)}</p><p>${esc(p.note)}</p><h3 style="margin-top:12px">Look for</h3><ul>${lookFor[p.kind].map(x=>`<li>${x}</li>`).join('')}</ul><div class="row"><button class="button primary" data-next>Start the tour</button></div>`);
  if(stop<=n){const v=p.videos[stop-1];return card(`<h3>${p.videos.length>1?`Stop ${stop} of ${n}`:'The tour'}</h3><p>${esc(v?v[1]:p.link[1])}</p><div class="row">${v?`<button class="button rbf" data-play="${stop-1}">Play tour</button>`:`<a class="button rbf" href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>`}<button class="button" data-next>${stop<n?'Next stop':'Finish'}</button></div>`,true)}
  card(`<h2>Your turn</h2><p>You saw how ${esc(p.name)} does it. Now try a small version: <strong>${sampleNames[p.sample].toLowerCase()}</strong>. It is free, and you test your design against real numbers.</p><div class="row"><a class="button rbf" href="${home}?sample=${p.sample}">Try the project</a><button class="button" data-out>Visit another</button></div>`)}
const filmDist=s=>{const hf=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect);return Math.min(23,Math.max(s.W/2/Math.tan(hf/2)*1.06,s.h/2/Math.tan(cam.fov*Math.PI/360)*1.5))};
async function next(d=1){if(busy||mode!=='hall')return;const n=hall.userData.n,t=Math.max(0,Math.min(n+1,stop+d));if(t===stop)return;busy=true;closeFilm();card('');stop=t;
  if(stop===0)await fly({p:[.6,3,7],y:.06,t:.03},1300);
  else if(stop<=n){const s=screens[stop-1];const x=12.4-filmDist(s);await fly({p:[-.4,2.8,s.z+8],y:.35,t:0},1500);await fly({p:[Math.max(-10.5,x),4.6,s.z],y:-Math.PI/2,t:portrait()?-.0:-.03},1300)}
  else await fly({p:[0,3,-hall.userData.L+9],y:0,t:.05},1700);hallCard();busy=false}
async function leave(quiet){closeFilm();card('');await fade(true);const id=here.id,s=spots[id];mode='street';scene=street;hall=null;screens=[];spinners.length=0;bobbers.length=0;street.traverse(c=>{if(c.userData.spin)spinners.push(c);if(c.userData.bob)bobbers.push(c)});pos.set(-s.side*1.5,2.7,s.z);yaw=-s.side*Math.PI/2;pitch=.12;here=null;$('#leave').hidden=true;$('#jumpwrap').hidden=false;$('#hud').classList.remove('inside');history.replaceState(null,'',location.pathname+location.search);if(!quiet)streetCard(places.find(p=>p.id===id));await fade(false)}
const portrait=()=>cam.aspect<.9;
function play(i){const v=here.videos[i],f=$('#film');if(!canEmbed){open(yt(v[0]),'_blank','noopener');return}f.hidden=false;f.innerHTML=`<iframe title="${esc(v[1])}" src="https://www.youtube-nocookie.com/embed/${v[0]}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; gyroscope; accelerometer" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="${yt(v[0])}" target="_blank" rel="noopener">Not playing? Open on YouTube</a>`;f.dataset.i=i;placeFilm()}
function closeFilm(){const f=$('#film');f.hidden=true;f.innerHTML=''}
function placeFilm(){const f=$('#film');if(f.hidden||mode!=='hall')return;const s=screens[+f.dataset.i];if(!s)return;const a=new T.Vector3(12.4,5.1+s.h/2,s.z-s.W/2).project(cam),b=new T.Vector3(12.4,5.1-s.h/2,s.z+s.W/2).project(cam),w=world.clientWidth,h=world.clientHeight,x=v=>(v+1)/2*w,y=v=>(1-v)/2*h;const l=Math.min(x(a.x),x(b.x)),t=Math.min(y(a.y),y(b.y));f.style.cssText=`left:${l}px;top:${t}px;width:${Math.abs(x(a.x)-x(b.x))}px;height:${Math.abs(y(a.y)-y(b.y))}px`}
function begin(){if(started)return;started=true;$('#start').classList.add('off');$('#hud').hidden=false;count()}

/* ---------- controls ---------- */
const walk=v=>{if(flying||busy)return;if(mode==='street')vel+=v;else if(Math.abs(v)>.02&&performance.now()-(walk.t||0)>900){walk.t=performance.now();next(v>0?1:-1)}};
$('#go').onclick=async()=>{begin();busy=true;await fly({p:[0,2.6,-9],y:0,t:.05},2200);busy=false};
world.addEventListener('wheel',e=>{if(!started||e.ctrlKey)return;if(mode==='street'&&pos.z<-len+GAP-8&&e.deltaY>0)return;e.preventDefault();walk(e.deltaY*.0011)},{passive:false});
let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(!started||flying)return;lookX=Math.max(-1.7,Math.min(1.7,lookX+dx*.0045));if(mode==='street'&&e.pointerType==='touch')walk(-dy*.0035)});
canvas.addEventListener('pointerup',e=>{if(drag&&drag.m<8&&started&&!busy){const r=canvas.getBoundingClientRect(),q=new T.Raycaster();q.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);if(mode==='street'){const h=q.intersectObjects(hit)[0];if(h){const id=h.object.userData.id;near?.id===id&&Math.abs(pos.z-spots[id].z)<2?enter(id):goTo(id)}}else{const h=q.intersectObjects(screens.map(s=>s.mesh))[0];if(h&&stop===h.object.userData.film+1&&here.videos.length)play(h.object.userData.film);else if(h)next()}}drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
const keys={};addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||!started||world.getBoundingClientRect().bottom<120)return;if(/^Arrow|^[wasd]$/i.test(e.key)){keys[e.key.toLowerCase()]=1;e.preventDefault();if(mode==='hall'&&!e.repeat){if(/up|right|w|d$/i.test(e.key))next();else next(-1)}}if(e.key==='Enter'&&near&&e.target===document.body)enter(near.id);if(e.key==='Escape'&&mode==='hall'&&!busy)leave()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
for(const[id,v]of[['#fwd',1],['#back',-1]]){const b=$(id);let t;const on=e=>{e.preventDefault();if(mode==='hall')return next(v);t=setInterval(()=>walk(v*.05),30)};b.addEventListener('pointerdown',on);for(const k of['pointerup','pointerleave','pointercancel'])b.addEventListener(k,()=>clearInterval(t));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')mode==='hall'?next(v):walk(v*.8)})}
$('#jump').onchange=e=>{if(e.target.value)goTo(e.target.value);e.target.value='';e.target.blur()};$('#leave').onclick=()=>{if(!busy)leave()};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(b=q('[data-enter]'))enter(b.dataset.enter);else if(q('[data-next]'))next();else if(b=q('[data-play]'))play(+b.dataset.play);else if(q('[data-out]')&&!busy)leave();else if(b=q('[data-visit]')){world.scrollIntoView({behavior:calm?'auto':'smooth'});goTo(b.dataset.visit).then(()=>enter(b.dataset.visit))}});

/* ---------- drawing ---------- */
function size(){const w=world.clientWidth,h=world.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=Math.min(88,Math.max(56,2*Math.atan(Math.tan(33*Math.PI/180)/cam.aspect)*180/Math.PI));cam.updateProjectionMatrix();if(mode==='hall'&&stop>0&&stop<=hall.userData.n&&!flying){pos.x=Math.max(-10.5,12.4-filmDist(screens[stop-1]))}}
new ResizeObserver(size).observe(world);size();
let last=performance.now(),visible=true;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(world);
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(flying){const f=flying,k=Math.min(1,(now-f.s)/f.ms),e=sm(k);pos.lerpVectors(f.a.p,f.b.p,e);yaw=f.a.y+(f.b.y-f.a.y)*e;pitch=f.a.t+(f.b.t-f.a.t)*e;if(k>=1){flying=null;f.done()}}
  else if(mode==='street'&&started){const u=(keys.arrowup||keys.w?1:0)-(keys.arrowdown||keys.s?1:0);if(u)vel+=u*dt*1.1;const t=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);if(t)lookX-=t*dt*1.6;vel*=Math.pow(.02,dt);
    if(Math.abs(vel)>.004){pos.z=Math.max(-len+GAP-10,Math.min(24,pos.z-vel*dt*62));pos.x+=(0-pos.x)*Math.min(1,dt*3);yaw+=(angle(yaw,0)-yaw)*Math.min(1,dt*3);pitch+=(.05-pitch)*dt*3;if(!drag)lookX*=Math.pow(.25,dt);let best=null,bd=99;for(const p of places){const d=Math.abs(pos.z-11-spots[p.id].z)+(spots[p.id].side*-(yaw+lookX)<0?1:0);if(d<bd){bd=d;best=p}}if(best&&bd<11&&best!==near&&!busy)streetCard(best)}}
  for(const d of doors){const w=d.want?1:0;if(d.open!==w){d.open+=Math.sign(w-d.open)*Math.min(Math.abs(w-d.open),dt*1.9);const e=sm(d.open)*2.6;d.dl.position.x=-1.4-e;d.dr.position.x=1.4+e}}
  if(!calm){for(const s of spinners)s.userData.axis==='y'?s.rotation.y+=s.userData.spin*dt:s.rotation.z+=s.userData.spin*dt;for(const b of bobbers)b.position.y=3.2+Math.sin(now/700)*.22;if(hall)hall.userData.crane.position.z=-hall.userData.L/2+Math.sin(now/5200)*hall.userData.L*.34}
  const idle=!started&&!calm;cam.position.copy(pos);cam.position.y+=(flying||Math.abs(vel)>.02)&&!calm?Math.sin(now/115)*.035:0;cam.rotation.set(pitch,yaw+lookX+(idle?Math.sin(now/3800)*.12:0),0);sky.position.set(pos.x,0,pos.z);if(visible){renderer.render(scene,cam);placeFilm()}requestAnimationFrame(frame)}
Promise.race([Promise.all([document.fonts.load('800 40px Montserrat'),document.fonts.load('italic 40px "Instrument Serif"')]),new Promise(r=>setTimeout(r,1500))]).then(()=>requestAnimationFrame(frame));
const want=()=>{const id=location.hash.slice(1);if(spots[id]&&here?.id!==id)goTo(id).then(()=>enter(id))};addEventListener('hashchange',want);want();
globalThis.__tour={goTo,enter,next,play,leave,get busy(){return busy},pos};
}
