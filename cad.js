// 3D model viewer: the designed part, its FEA or heat result, or the moving mount. Drag to turn it.
import * as T from './vendor/three.module.min.js';
import {materials} from './member-engine.js';
const PI=Math.PI,V=(x,y)=>new T.Vector2(x,y);
const C={wine:'#7a1a31',ink:'#2c0a14',cream:'#fbf3e4',camel:'#cf9f55',rose:'#c4626a',steel:'#b9b3ac',dark:'#4a3a3c',sage:'#a9aa82'};
const metal={aluminum:'#d9d6d0',steel:'#8e8c8c',titanium:'#b8a99b'};
// blue-free scale that suits the site: cream (low) to camel, rose, wine (high)
const RAMP=['#f6ecd8','#ecd09a','#e0a35c','#cf6a4a','#a92f3f','#5a0c22'].map(c=>new T.Color(c));
export const ramp=(x,o=new T.Color())=>{x=Math.min(.9999,Math.max(0,x))*(RAMP.length-1);const i=x|0;return o.copy(RAMP[i]).lerp(RAMP[i+1],x-i)};
export const rampCSS='linear-gradient(90deg,#f6ecd8,#ecd09a,#e0a35c,#cf6a4a,#a92f3f,#5a0c22)';
const mats={};const mat=(c,o={})=>mats[c+JSON.stringify(o)]??=new T.MeshPhysicalMaterial({color:c,roughness:.42,metalness:.15,clearcoat:.3,...o});
const met=c=>mat(c,{metalness:.85,roughness:.32,clearcoat:0});
const M=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const box=(w,h,d,m,x,y,z)=>M(new T.BoxGeometry(w,h,d),m,x,y,z),cyl=(r,h,m,x,y,z,r2=r,n=32)=>M(new T.CylinderGeometry(r2,r,h,n),m,x,y,z),G=(...a)=>{const g=new T.Group();g.add(...a);return g};
const round=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};
const hole=(s,x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,PI*2,true);s.holes.push(p)};
const slab=(s,t)=>new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.35,bevelThickness:.35,bevelSegments:2,curveSegments:20});
const label=(text,size=9)=>{const c=document.createElement('canvas'),x=c.getContext('2d');x.font='700 44px "Instrument Sans",Arial';const w=x.measureText(text).width+36;c.width=w;c.height=66;x.font='700 44px "Instrument Sans",Arial';x.fillStyle='#2c0a14';x.beginPath();x.roundRect(0,0,w,66,33);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(text,18,35);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));s.scale.set(w/66*size,size,1);s.renderOrder=9;s.userData.label=1;return s};
const arrow=(from,to,color,r=1.3)=>{const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),l=d.length(),g=G(cyl(r,l-r*5,mat(color),0,(l-r*5)/2,0),M(new T.ConeGeometry(r*2.6,r*5.4,20),mat(color),0,l-r*2.6,0));g.position.copy(a);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return g};
const dim=(a,b,text,size)=>{const g=new T.Group(),A=new T.Vector3(...a),B=new T.Vector3(...b),l=new T.Line(new T.BufferGeometry().setFromPoints([A,B]),new T.LineBasicMaterial({color:C.ink}));g.add(l);const s=label(text,size);s.position.copy(A).add(B).multiplyScalar(.5);g.add(s);g.userData.label=1;return g};

/* what sits on the part: a simple model of the real payload, about 40 mm wide */
const payload={
camera:()=>G(box(34,28,30,mat(C.ink),0,14,0),cyl(10,16,mat(C.dark),22,14,0).rotateZ(-PI/2),cyl(8,1,mat('#8c4a5a',{roughness:.05}),31,14,0).rotateZ(-PI/2),box(10,5,14,mat(C.wine),-4,30,0)),
lidar:()=>G(cyl(18,10,mat(C.ink),0,5,0),cyl(17,16,mat('#5b2030',{roughness:.05}),0,18,0),cyl(18,6,mat(C.cream),0,29,0)),
antenna:()=>G(cyl(4,16,met(C.steel),0,8,0),(()=>{const p=[];for(let i=0;i<=12;i++){const r=i/12*26;p.push(V(r,r*r/52))}const d=M(new T.LatheGeometry(p,40),mat(C.cream,{side:T.DoubleSide}),0,24,0);d.rotation.z=-1.05;return d})(),cyl(1.2,18,met(C.steel),9,30,0).rotateZ(-1.05)),
radar:()=>G(box(12,36,44,mat(C.cream),0,20,0),...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>box(1.5,8,10,mat(C.camel),6.6,20+i*11,j*13)))),
sensor:()=>G(cyl(3,22,met(C.steel),0,11,0),M(new T.SphereGeometry(5,20,14),mat(C.rose),0,24,0),...[0,1,2].map(i=>{const g=G(box(15,1.6,1.6,mat(C.ink),8,24,0),M(new T.SphereGeometry(5,18,12,0,PI),mat(C.camel,{side:T.DoubleSide}),18,24,0));g.rotation.y=i*PI*2/3;return g})),
box:()=>G(box(44,20,34,mat(C.wine),0,10,0),...[-12,0,12].map(z=>box(4,8,8,met(C.camel),23,9,z)),box(30,1.5,20,mat(C.cream),0,20.5,0)),
probe:()=>G(box(16,12,14,mat(C.ink),0,6,0),cyl(2.2,44,met(C.steel),24,8,0).rotateZ(-PI/2),M(new T.ConeGeometry(2.2,10,16),met(C.camel),51,8,0).rotateZ(-PI/2)),
tool:()=>G(cyl(9,18,mat(C.ink),0,9,0),cyl(5,20,met(C.steel),0,-10,0,3),...[0,1,2].map(i=>{const g=G(box(3,16,4,mat(C.camel),7,-22,0));g.rotation.y=i*PI*2/3;return g})),
optic:()=>G(box(12,8,34,mat(C.ink),0,4,0),M(new T.TorusGeometry(14,2.6,14,40),mat(C.camel),0,22,0).rotateY(PI/2),cyl(13,2.5,mat('#e9d9d4',{roughness:.02,metalness:.2}),0,22,0).rotateZ(PI/2)),
wheel:()=>G(cyl(20,8,met(C.steel),0,12,0),cyl(21,3,mat(C.wine),0,12,0),cyl(5,22,mat(C.ink),0,11,0),box(44,3,44,mat(C.dark),0,1.5,0)),
scope:()=>G(box(34,5,26,mat(C.ink),0,2.5,0),box(6,38,10,mat(C.cream),-10,22,0),cyl(5,22,met(C.steel),4,28,0),cyl(3,10,mat(C.camel),4,14,0),box(20,2,18,mat(C.wine),4,9,0)),
computer:()=>G(box(46,14,34,mat(C.ink),0,7,0),...Array.from({length:8},(_,i)=>box(44,5,1.6,mat(C.dark),0,16,-14+i*4)),box(1,6,20,mat(C.camel),23.2,7,0)),
battery:()=>G(...[-1,0,1].flatMap(i=>[-1,1].map(j=>cyl(7,30,mat(i?C.wine:C.camel),i*15,15,j*8))),box(48,3,34,mat(C.ink),0,31,0))};
const pay=k=>(payload[k]||payload.box)();

function screw(x,y,z,r=4){return G(cyl(r,3,met('#6d6262'),x,y+1.5,z,r,6),cyl(r*1.5,.9,met(C.steel),x,y+.4,z))}
const armShape=(L,w)=>{const s=round(L,w,Math.min(6,w/3));hole(s,L/2-w*.32,0,Math.max(1.6,w*.11));hole(s,L/2-w*.32-Math.max(9,w*.6),0,Math.max(1.6,w*.11));return s};
function structure(d,o){const{length:L,width:w,thickness:t}=d,g=new T.Group(),m=met(metal[d.material]),part=new T.Group();
  const wall=box(14,Math.max(76,t*6),Math.max(96,w*2.2),mat('#8b6f69',{roughness:.9}),-L/2-13,0,0);
  const fh=Math.max(38,t*4),fw=w+26,fs=round(fw,fh,5);for(const x of[-fw/2+7,fw/2-7])for(const y of[-fh/2+7,fh/2-7])hole(fs,x,y,2.4);const fl=M(slab(fs,5),m);fl.rotation.y=PI/2;fl.position.set(-L/2-5.6,0,0);
  const arm=M(slab(armShape(L,w),Math.max(.6,t-.7)),m);arm.rotation.x=-PI/2;arm.position.y=-t/2+.35;part.add(fl,arm);
  if(!o.plain){const gs=new T.Shape([V(0,0),V(Math.min(26,L*.2),0),V(0,Math.min(14,fh/2-t/2-2))]);for(const s of[-1,1]){const q=M(slab(gs,2),m);q.position.set(-L/2,-t/2,s*(w/2-3)-1);q.scale.y=-1;part.add(q)}}
  g.add(wall,part);for(const z of[-fw/2+7,fw/2-7])for(const y of[-fh/2+7,fh/2-7]){const s=screw(0,0,0,3.6);s.rotation.z=-PI/2;s.position.set(-L/2-.2,y,z);g.add(s)}
  if(!o.fea){const p=pay(o.payload);p.position.set(L/2-w*.45,t/2,0);if(o.payload==='tool')p.position.y=-t/2-18;g.add(p);if(o.exploded){p.position.y+=34;fl.position.x-=0}}
  if(o.load)g.add(arrow([L/2-6,t/2+62,0],[L/2-6,t/2+(o.fea?2:44),0],C.wine,1.8));
  if(o.dims)g.add(dim([-L/2,-t/2-20,w/2+14],[L/2,-t/2-20,w/2+14],`${L} mm`),dim([L/2+12,0,-w/2],[L/2+12,0,w/2],`${w} mm`,8),dim([-L*.12,-t/2,w/2+4],[-L*.12,t/2,w/2+4],`${t} mm thick`,8));
  g.userData={part,size:Math.max(L*1.15,110)};return g}
function feaMesh(r){const[nx,ny,nz]=r.mesh,P=[],col=[],idx=[],back=[],S=1e3,quad=(ids)=>{const b=P.length/3;for(const n of ids)back.push(n);for(let i=0;i<4;i++){P.push(0,0,0);col.push(0,0,0)}idx.push(b,b+1,b+2,b,b+2,b+3)};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){quad([r.id(i,j,nz),r.id(i+1,j,nz),r.id(i+1,j+1,nz),r.id(i,j+1,nz)]);quad([r.id(i,j+1,0),r.id(i+1,j+1,0),r.id(i+1,j,0),r.id(i,j,0)])}
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){quad([r.id(i,0,k),r.id(i+1,0,k),r.id(i+1,0,k+1),r.id(i,0,k+1)]);quad([r.id(i,ny,k+1),r.id(i+1,ny,k+1),r.id(i+1,ny,k),r.id(i,ny,k)])}
  for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)quad([r.id(nx,j,k),r.id(nx,j+1,k),r.id(nx,j+1,k+1),r.id(nx,j,k+1)]);
  const g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(P,3),c=new T.Float32BufferAttribute(col,3),q=new T.Color();g.setAttribute('position',p);g.setAttribute('color',c);g.setIndex(idx);
  back.forEach((n,i)=>{ramp(r.vm[n]/r.peak,q);c.setXYZ(i,q.r,q.g,q.b)});
  const mesh=new T.Mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide})),wire=[];
  const amp=Math.min(60,r.L*1e3*.16/(r.tip*1e3));const at=(n,s)=>{const i=n/((ny+1)*(nz+1))|0,m=n%((ny+1)*(nz+1)),j=m/(nz+1)|0,k=m%(nz+1);return[(i/nx-.5)*r.L*S+r.u[n*3]*S*s,(k/nz-.5)*r.t*S+r.u[n*3+2]*S*s,-(j/ny-.5)*r.b*S-r.u[n*3+1]*S*s]};
  const lines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#2c0a14',transparent:true,opacity:.28})),seg=[];for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){if(i<nx)seg.push(r.id(i,j,nz),r.id(i+1,j,nz));if(j<ny)seg.push(r.id(i,j,nz),r.id(i,j+1,nz))}
  const lp=new T.Float32BufferAttribute(new Float32Array(seg.length*3),3);lines.geometry.setAttribute('position',lp);
  const pose=s=>{back.forEach((n,i)=>p.setXYZ(i,...at(n,s*amp)));p.needsUpdate=true;seg.forEach((n,i)=>{const a=at(n,s*amp);lp.setXYZ(i,a[0],a[1]+.08,a[2])});lp.needsUpdate=true};pose(1);g.computeVertexNormals();mesh.frustumCulled=lines.frustumCulled=false;return{o:G(mesh,lines),pose,amp}}
class Helix extends T.Curve{constructor(r,h,n){super();this.r=r;this.h=h;this.n=n}getPoint(t,o=new T.Vector3()){const a=t*this.n*PI*2;return o.set(Math.cos(a)*this.r,t*this.h,Math.sin(a)*this.r)}}
function mount(d,o){const g=new T.Group(),base=new T.Group(),top=new T.Group(),W=92,D=72,H=34,wire=1.1+Math.sqrt(d.stiffness/6000)*2.1,turns=Math.round(8-d.stiffness/6000*3),dr=3+d.damping*7;
  const bs=round(W+26,D+20,8);for(const x of[-1,1])for(const y of[-1,1])hole(bs,x*(W/2+6),y*(D/2+3),3);const b=M(slab(bs,7),met('#8a7c78'));b.rotation.x=-PI/2;b.position.y=-7;base.add(b);
  const ts=round(W,D,8);const p=M(slab(ts,5),met(metal.aluminum));p.rotation.x=-PI/2;top.add(p);const q=pay(o.payload);q.position.y=5.6;q.scale.setScalar(1.25);top.add(q);
  const springs=[];for(const x of[-1,1])for(const z of[-1,1]){const s=M(new T.TubeGeometry(new Helix(8,1,turns),turns*22,1,8),met('#a8323f'));s.geometry.scale(1,1,1);s.position.set(x*(W/2-14),0,z*(D/2-13));springs.push(s);base.add(s,cyl(10,2,mat(C.ink),s.position.x,1,s.position.z))}
  // tube radius has to survive stretching, so springs are rebuilt at rest height and only scaled a little
  springs.forEach(s=>{s.geometry.dispose();s.geometry=new T.TubeGeometry(new Helix(8,H,turns),turns*22,wire,8)});
  const dam=cyl(dr,H*.55,mat(C.camel),0,H*.28+.5,0),rod=cyl(dr*.42,H*.6,met(C.steel),0,-H*.3,0);base.add(dam);top.add(rod);top.position.y=H;g.add(base,top);
  if(o.dims){g.add(dim([W/2+18,0,D/2],[W/2+18,H,D/2],`k = ${d.stiffness} N/m`,8));const l=label(`ζ = ${d.damping}`,8);l.position.set(0,H*.4,D/2+14);g.add(l)}
  g.userData={part:G(b.clone(),p.clone()),size:150,H,set:(y0,y1)=>{base.position.y=y0;top.position.y=H+y1;springs.forEach(s=>s.scale.y=(H+y1-y0)/H)}};return g}
function plate(d,o,r){const{length:L,width:w,thickness:t}=d,g=new T.Group(),part=new T.Group(),m=met(metal[d.material]);
  if(!r){const s=round(L,w,8);for(const x of[-1,1])for(const y of[-1,1])hole(s,x*(L/2-9),y*(w/2-9),2.2);const p=M(slab(s,Math.max(.4,t-.7)),m);p.rotation.x=-PI/2;p.position.y=-t/2+.35;part.add(p)}
  else{const pg=new T.PlaneGeometry(L,w,r.nx-1,r.ny-1).rotateX(-PI/2),c=new Float32Array(r.nx*r.ny*3),q=new T.Color(),lo=o.lo??r.min,hi=o.hi??r.max;for(let j=0;j<r.ny;j++)for(let i=0;i<r.nx;i++){ramp((r.T[i*r.ny+j]-lo)/(hi-lo),q);c.set([q.r,q.g,q.b],(j*r.nx+i)*3)}pg.setAttribute('color',new T.BufferAttribute(c,3));const u=M(pg,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}),0,t/2,0);const v=u.clone();v.position.y=-t/2;part.add(u,v,box(L,t*.96,w,mat('#b98567'),0,0,0))}
  g.add(part);const pad=o.pad||40,ph=pad>40?1.6:0;if(r){const q=pad/2,pts=[[-q,-q],[q,-q],[q,q],[-q,q],[-q,-q]].map(([x,z])=>new T.Vector3(x,t/2+.6,z));g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:C.ink})))}else{if(ph)g.add(box(pad,1.6,pad,met('#c07a55'),0,t/2+.8,0));const chip=G(box(40,6,40,mat(C.ink),0,0,0),box(26,1,26,met(C.steel),0,3.4,0),...[-1,1].flatMap(s=>[-12,-4,4,12].map(z=>box(4,1.4,2,met(C.camel),s*21,-2,z))));chip.position.y=t/2+3.2+ph;g.add(chip)}
  for(const x of[-1,1])for(const z of[-1,1])g.add(cyl(4,20,mat(C.camel),x*(L/2-9),-t/2-10,z*(w/2-9)),screw(x*(L/2-9),t/2,z*(w/2-9),3.4));g.add(box(L+20,3,w+20,mat('#8b6f69',{roughness:.9}),0,-t/2-22,0));
  if(o.air)for(let i=0;i<12;i++){const a=arrow([0,0,0],[0,20,0],C.rose,.9);a.userData.rise=i/12;a.position.set((i%4-1.5)*L/4.4,t/2+4,((i/4|0)-1)*w/3.4);g.add(a)}
  if(o.dims)g.add(dim([-L/2,t/2+2,w/2+16],[L/2,t/2+2,w/2+16],`${L} mm`,11),dim([L/2+16,t/2+2,-w/2],[L/2+16,t/2+2,w/2],`${w} mm`,11),dim([-L/2-4,-t/2,w/2+5],[-L/2-4,t/2,w/2+5],`${t} mm thick`,10));
  g.userData={part,size:Math.max(L,w)*1.05};return g}

export class CadView{
  constructor(){const c=this.canvas=document.createElement('canvas');c.className='cadcanvas';c.setAttribute('role','img');
    this.r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:false});this.r.toneMapping=T.ACESFilmicToneMapping;this.r.toneMappingExposure=1.05;this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;
    const s=this.scene=new T.Scene(),e=new T.Scene();e.background=new T.Color('#b59c8f');const pl=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};pl('#fff6e6',5,-5,6,4,5,5);pl('#ffd6c4',2.5,7,2,2,4,8);pl('#fff',2,0,9,0,8,8);pl('#5a2030',.8,0,-8,0,12,12);const pm=new T.PMREMGenerator(this.r);s.environment=pm.fromScene(e,.04).texture;pm.dispose();s.environmentIntensity=.75;
    const k=this.key=new T.DirectionalLight('#fff2df',2.2);k.position.set(-90,190,130);k.castShadow=true;k.shadow.mapSize.setScalar(1024);Object.assign(k.shadow.camera,{left:-190,right:190,top:190,bottom:-190,far:600});k.shadow.bias=-.0008;k.shadow.normalBias=.6;s.add(k,new T.HemisphereLight('#fff','#b38c7a',.7));
    this.cam=new T.PerspectiveCamera(28,1.5,1,3000);this.a=.78;this.b=.46;this.spin=1;this.zoom=1;this.t0=performance.now();this.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let d=null;c.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];this.spin=0;c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!d)return;this.a-=(e.clientX-d[0])*.008;this.b=Math.max(-.25,Math.min(1.45,this.b+(e.clientY-d[1])*.006));d=[e.clientX,e.clientY]});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>d=null);
    this.loop=this.loop.bind(this);requestAnimationFrame(this.loop)}
  place(el){if(el&&this.canvas.parentNode!==el)el.prepend(this.canvas)}
  // mode: part | load | fea | motion | heat | fix
  show(type,design,{mode='part',payload='box',sim=null,pad=40,lo,hi,mission=null}={}){
    if(this.g){this.scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.label&&o.material?.map){o.material.map.dispose()}})}
    this.anim=null;let g;const d=design,dims=mode==='part';
    if(type==='structure'){const fea=mode==='fea'&&sim;g=structure(d,{payload,dims,fea,load:mode!=='part',plain:fea});if(fea){g.userData.part.visible=false;const f=feaMesh(sim);g.add(f.o);const ar=g.children.find(c=>c.children?.length===2&&c.quaternion.w===0);this.anim=t=>f.pose(this.still?1:.5-.5*Math.cos(t*1.6));this.scale=f.amp}}
    else if(type==='isolation'){g=mount(d,{payload,dims});if(mode==='motion'&&mission){const q=mission.requirements,fn=Math.sqrt(d.stiffness/q.payload)/2/PI,r=q.frequency/fn,z=d.damping,re=1-r*r,im=2*z*r,Tm=Math.sqrt((1+im*im)/(re*re+im*im)),ph=Math.atan2(im,1)-Math.atan2(im,re);this.anim=t=>{const w=t*(this.still?0:9);g.userData.set(Math.sin(w)*6,Math.sin(w+ph)*6*Tm)}}}
    else{const hot=(mode==='heat'||mode==='fix')&&sim;g=plate(d,{dims,pad,air:hot,lo,hi},hot?sim:null);if(hot)this.anim=t=>g.children.forEach(c=>{if(c.userData.rise===undefined)return;const k=(c.userData.rise+t*.35)%1;c.position.y=d.thickness/2+4+k*34;c.scale.setScalar(Math.sin(k*PI)*.9+.01)})}
    this.g=g;this.scene.add(g);const B=new T.Box3();g.traverse(o=>{if(o.isMesh&&!o.userData.label)B.expandByObject(o)});this.c=B.getCenter(new T.Vector3());this.size=g.userData.size;this.part=g.userData.part;this.type=type;this.design=d}
  draw(w,h,a=this.a,b=this.b){const f=this.size*(w/h<1.15?1.35:1)/this.zoom,D=f/2/Math.tan(14*PI/180)*1.12/Math.min(1,w/h/1.25);this.cam.aspect=w/h;this.cam.position.set(this.c.x+Math.sin(a)*Math.cos(b)*D,this.c.y+Math.sin(b)*D,this.c.z+Math.cos(a)*Math.cos(b)*D);this.cam.lookAt(this.c);this.cam.updateProjectionMatrix();this.r.render(this.scene,this.cam)}
  loop(now){requestAnimationFrame(this.loop);const c=this.canvas;if(!this.g||!c.isConnected)return;const q=c.getBoundingClientRect();if(q.bottom<0||q.top>innerHeight||!q.width)return;const w=c.clientWidth,h=c.clientHeight,p=Math.min(devicePixelRatio||1,1.75);if(this.w!==w||this.h!==h||this.p!==p){this.w=w;this.h=h;this.p=p;this.r.setPixelRatio(p);this.r.setSize(w,h,false)}
    const t=(now-this.t0)/1000;if(this.spin&&!this.still)this.a+=.0022;this.anim?.(t);this.draw(w,h)}
  thumb(type,design,payload,w=480,h=300){this.w=0;this.show(type,design,{payload});this.scene.remove();this.g.traverse(o=>{if(o.userData.label)o.visible=false});this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.draw(w,h,.78,.44);return this.canvas.toDataURL('image/webp',.86)}
  // binary STL of the made part, in millimetres
  stl(){const tri=[],v=[0,1,2].map(()=>new T.Vector3()),n=new T.Vector3(),e=new T.Vector3();this.part.updateMatrixWorld(true);const inv=this.part.matrixWorld.clone().invert();this.part.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index,mt=inv.clone().multiply(o.matrixWorld),flip=mt.determinant()<0,c=ix?ix.count:p.count;for(let i=0;i<c;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(mt);const[a,b,d]=flip?[v[0],v[2],v[1]]:v;n.copy(b).sub(a).cross(e.copy(d).sub(a)).normalize();tri.push([n.x,-n.z,n.y,...[a,b,d].flatMap(q=>[q.x,-q.z,q.y])])}});const buf=new DataView(new ArrayBuffer(84+tri.length*50));buf.setUint32(80,tri.length,true);tri.forEach((r,i)=>r.forEach((x,j)=>buf.setFloat32(84+i*50+j*4,x,true)));return new Blob([buf],{type:'model/stl'})}
}
export function scad(type,d,title){const head=`// ${title}\n// Made with guppyfish. Open in OpenSCAD (free) and change the numbers. Units are mm.\n$fn = 64;\n`;
  if(type==='structure')return head+`length = ${d.length};\nwidth = ${d.width};\nthickness = ${d.thickness};\nflange = 5;\nbolt = 4.8;   // hole for an M4 bolt with room\n\nmodule arm() difference() {\n  translate([0, -width/2, -thickness/2]) cube([length, width, thickness]);\n  for (x = [length - width*0.32, length - width*0.32 - max(9, width*0.6)])\n    translate([x, 0, 0]) cylinder(d = max(3.2, width*0.22), h = thickness*3, center = true);\n}\nmodule wall_plate() {\n  h = max(38, thickness*4); w = width + 26;\n  difference() {\n    translate([-flange, -w/2, -h/2]) cube([flange, w, h]);\n    for (y = [-w/2 + 7, w/2 - 7], z = [-h/2 + 7, h/2 - 7])\n      translate([-flange/2, y, z]) rotate([0, 90, 0]) cylinder(d = bolt, h = flange*3, center = true);\n  }\n}\nunion() { arm(); wall_plate(); }\n`;
  if(type==='thermal')return head+`length = ${d.length};\nwidth = ${d.width};\nthickness = ${d.thickness};\n\ndifference() {\n  translate([-length/2, -width/2, 0]) cube([length, width, thickness]);\n  for (x = [-length/2 + 9, length/2 - 9], y = [-width/2 + 9, width/2 - 9])\n    translate([x, y, 0]) cylinder(d = 4.4, h = thickness*3, center = true);\n}\n`;
  return head+`// Total spring stiffness ${d.stiffness} N/m, so each of the four springs is ${d.stiffness/4} N/m. Damping ratio ${d.damping}.\nw = 118; d = 92; plate = 7; gap = 34;\nmodule base() difference() {\n  translate([-w/2, -d/2, 0]) cube([w, d, plate]);\n  for (x = [-52, 52], y = [-39, 39]) translate([x, y, 0]) cylinder(d = 6, h = plate*3, center = true);\n}\nmodule tray() translate([-46, -36, plate + gap]) cube([92, 72, 5]);\nbase(); tray();\n`}
export {materials};
