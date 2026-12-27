// 3D model viewer: the designed part, its FEA or heat result, or the moving mount. Drag to turn it.
import * as T from './vendor/three.module.min.js';
import {materials} from './member-engine.js';
import {build3} from './kinds3d.js';
import {ev,pieces,foldPath,shapeScad} from './shapes.js';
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
Object.assign(payload,{
stereo:()=>G(...[-30,30].map(z=>G(box(22,20,22,mat(C.ink),0,10,z),cyl(7,8,mat(C.dark),14,10,z).rotateZ(-PI/2),cyl(5.6,1,mat('#8c4a5a',{roughness:.05}),18.4,10,z).rotateZ(-PI/2))),box(12,5,42,mat(C.wine),-3,3,0)),
multi:()=>G(box(26,30,38,mat(C.ink),0,15,0),...[[-10,8],[10,8],[-10,22],[10,22],[0,15]].map(([z,y],i)=>cyl(4,6,mat(['#8c4a5a',C.camel,C.rose,C.sage,C.cream][i],{roughness:.1}),14,y,z).rotateZ(-PI/2)),box(18,4,26,mat(C.wine),0,32,0)),
panel:()=>G(box(8,58,72,mat(C.cream),0,29,0),...[-2,-1,0,1,2].flatMap(i=>[-1,0,1].map(j=>box(1.6,12,9,mat(C.camel),5,29+j*17,i*13))),box(14,8,40,mat(C.ink),-4,4,0)),
horn:()=>{const q=new T.CylinderGeometry(24,8,34,4,1,true).rotateY(PI/4).rotateZ(-PI/2);return G(M(q,mat(C.camel,{side:T.DoubleSide}),18,24,0),box(22,16,12,met(C.steel),-8,24,0),box(12,24,18,mat(C.ink),-8,12,0))}});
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

/* ---------- the 45 project builds, drawn from the recipes in shapes.js ---------- */
const V3=(x,y,z)=>new T.Vector3(x,y,z),tint=(c,o)=>mat(c,{roughness:.85,clearcoat:0,...o}),HX='#8b6f69',HL='#a88f85',HD='#5d4540';
function bit(q,v,m){let o;if(q.b)o=box(...q.b.map(e=>ev(e,v)),m,0,0,0);
  else if(q.c){const[r,h,ax,bore]=q.c.map((e,i)=>i===2?e:ev(e,v));let g;if(bore){const s=new T.Shape();s.absarc(0,0,r,0,PI*2);hole(s,0,0,bore);g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:36}).translate(0,0,-h/2)}else g=new T.CylinderGeometry(r,r,h,40).rotateX(PI/2);if(ax==='x')g.rotateY(PI/2);if(ax==='y')g.rotateX(-PI/2);o=M(g,m)}
  else{const[A,B,TH,R]=q.p.map(e=>ev(e,v)),s=round(A,B,R),e=TH>1.6?.35:0;for(const[a,b,d]of q.holes)hole(s,q.n==='x'?-ev(a,v):ev(a,v),q.n==='y'?-ev(b,v):ev(b,v),ev(d,v)/2);if(q.bore)hole(s,0,0,q.bore/2);const g=new T.ExtrudeGeometry(s,{depth:TH-2*e,bevelEnabled:e>0,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:22}).translate(0,0,-TH/2+e);if(q.n==='x')g.rotateY(PI/2);if(q.n==='y')g.rotateX(-PI/2);o=M(g,m)}
  o.position.set(...q.at.map(e=>ev(e,v)));if(q.r)o.rotation[q.r[0]]=q.r[1]*PI/180;return o}
const low=(q,v,k)=>{const y=ev(q.at[1],v),h=q.b?ev(q.b[1],v):q.c?(q.c[2]==='y'?ev(q.c[1],v):2*ev(q.c[0],v)):q.n==='y'?ev(q.p[2],v):ev(q.p[1],v);return y+k*h/2};
const rotor=(x,y,z,r=30)=>G(cyl(5,12,tint(C.ink),x,y+4,z),cyl(r,1.2,mat('#d9b9a6',{transparent:true,opacity:.42,clearcoat:0}),x,y+11,z),box(r*1.9,1.6,4,tint(C.ink),x,y+11.5,z)),
  rod=(a,b,r,m)=>{const A=V3(...a),B=V3(...b),d=B.clone().sub(A),o=cyl(r,d.length(),m,0,0,0);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());return o},
  wheel3=(x,y,z,r=17)=>G(cyl(r,14,tint(C.ink),x,y,z).rotateX(PI/2),cyl(r*.5,15,tint(C.camel),x,y,z).rotateX(PI/2));
// what the part is bolted to. The mounting face is at 0,0,0. Supports leave along +x, +y or -y.
const hosts={
 drone:()=>G(cyl(9.8,120,tint(HD),-62,22,0).rotateZ(PI/2),M(new T.SphereGeometry(30,28,18).scale(1.7,.8,1.1),tint(HL),-112,28,0),...[[-80,60],[-80,-60],[-150,60],[-150,-60]].flatMap(([x,z])=>[rod([-112,34,0],[x,40,z],3.4,tint(HD)),rotor(x,38,z,32)])),
 quad:()=>G(box(96,30,74,tint(HL),-54,4,0),box(70,14,50,tint(C.wine),-54,26,0),...[[-16,72],[-16,-72],[-98,72],[-98,-72]].flatMap(([x,z])=>[rod([-54,16,0],[x,24,z],4,tint(HD)),rotor(x,24,z,30)]),...[-30,30].map(z=>box(80,3,4,tint(C.ink),-54,-52,z)),...[-30,30].flatMap(z=>[-80,-28].map(x=>rod([x,-10,z*.8],[x,-52,z],2,tint(C.ink))))),
 pole:()=>G(cyl(24,40,tint(HL),0,-26,0),cyl(64,14,tint(HX),0,-52,0),...[0,1,2,3].map(i=>{const a=i*PI/2+.4;return cyl(3,10,met('#6d6262'),Math.cos(a)*50,-42,Math.sin(a)*50)}),box(30,34,14,tint(C.cream),0,-24,27),box(18,3,15,tint(C.wine),0,-14,27.5)),
 cubesat:()=>G(box(92,92,92,tint(C.camel),0,-50,0),...[-1,1].flatMap(s=>[box(70,3,88,tint('#4a1a2a'),s*84,-10,0),...[-1,0,1].map(i=>box(66,3.6,1,tint(C.camel),s*84,-10,i*29))]),...[-1,1].flatMap(x=>[-1,1].map(z=>box(7,100,7,met(C.steel),x*45,-52,z*45))),box(60,40,1,tint('#4a1a2a'),0,-52,46.6),cyl(12,2,tint(C.ink),0,-78,47).rotateX(PI/2)),
 rover:()=>G(box(150,12,96,tint(HL),0,-11,0),box(116,34,72,tint(C.cream),0,-34,0),...[-58,0,58].flatMap(x=>[-1,1].flatMap(s=>[wheel3(x,-68,s*62),rod([x*.6,-40,s*36],[x,-66,s*52],3,tint(HD))])),box(44,2,60,tint('#4a1a2a'),-48,-4,0)),
 tank:()=>{const g=new T.CylinderGeometry(230,230,190,60,1,true,PI/2-.52,1.04);return G(M(g,tint(C.cream,{side:T.DoubleSide}),-236,0,0),...[-88,88].map(y=>M(new T.TorusGeometry(231,3,10,60,1.04).rotateX(-PI/2).rotateY(.52),tint(HX),-236,y,0)),...[-.36,.36].map(a=>box(5,188,7,tint(HL),-236+232*Math.cos(a),0,232*Math.sin(a))))},
 spar:()=>G(box(25.6,39.6,210,tint(HL),-21,0,0),...[-76,76].map(z=>cyl(9,27,tint(HD),-21,0,z).rotateZ(PI/2)),M(new T.CylinderGeometry(1,1,210,48,1,false).scale(92,17,1).rotateX(0),tint(C.cream)).rotateX(PI/2).translateZ(-46).translateX(-60)),
 scope:()=>G(cyl(36.6,230,tint(C.cream),-44,0,-10).rotateX(PI/2),cyl(40,22,tint(C.wine),-44,0,100).rotateX(PI/2),cyl(33,1,tint(C.ink),-44,0,111.5).rotateX(PI/2),cyl(39,10,tint(HD),-44,0,-118).rotateX(PI/2),box(14,40,70,tint(HD),-44,-52,-40),cyl(30,16,tint(HX),-44,-78,-40)),
 wrist:()=>G(cyl(31,34,tint(C.cream),-25,0,0).rotateZ(PI/2),cyl(33,7,tint(C.wine),-40,0,0).rotateZ(PI/2),M(new T.SphereGeometry(33,30,20),tint(HL),-66,0,0),rod([-66,0,0],[-150,62,0],22,tint(C.cream)),M(new T.SphereGeometry(27,26,18),tint(HL),-150,62,0)),
 truck:()=>G(cyl(14.6,210,met(C.steel),-24,-30,0),cyl(26,8,tint(HD),-24,-112,0),box(170,10,130,tint(C.cream),-50,-121,0),box(150,46,124,tint(C.wine),-50,-149,0),box(60,30,125,tint('#4a1a2a'),0,-146,0)),
 lander:()=>G(M(new T.CylinderGeometry(66,72,70,8),tint(C.camel),-74,-4,0).rotateY(PI/8),M(new T.CylinderGeometry(50,64,18,8),tint(C.cream),-74,40,0).rotateY(PI/8),...[[-150,60],[-150,-60],[-20,86],[-20,-86]].flatMap(([x,z])=>[rod([-74+(x+74)*.6,-20,z*.6],[x,-88,z],4,tint(HD)),cyl(15,4,tint(C.camel),x,-90,z)]),cyl(16,16,tint(HD),-74,-46,0,24,24)),
 balloon:()=>G(box(130,10,86,tint(HX),0,5,0),...[-1,1].flatMap(x=>[-1,1].map(z=>rod([x*58,8,z*36],[0,86,0],1.3,tint(C.ink)))),box(40,26,40,tint(C.cream),-34,24,0),M(new T.SphereGeometry(52,36,26).scale(1,1.12,1),mat(C.cream,{roughness:.3,transparent:true,opacity:.9}),0,142,0),M(new T.ConeGeometry(14,18,24),tint(C.wine),0,82,0)),
 gripper:()=>G(box(44,92,84,tint(HL),-28,-6,0),cyl(28,40,tint(C.cream),-70,-6,0).rotateZ(PI/2),...[-1,1].flatMap(z=>[box(96,14,12,tint(C.ink),42,-46,z*31),box(26,24,5,tint(C.wine),84,-46,z*24)]),box(44,40,42,tint('#c9a27c'),88,-46,0),box(45,2,8,tint(C.cream),88,-25.6,0)),
 nose:()=>{const p=[V(40,0),V(47,-10),V(66,-44),V(82,-90),V(92,-150)].map(q=>q);const g=new T.LatheGeometry([V(0,0),...p],48);g.rotateZ(-PI/2);return G(M(g,tint(C.cream,{side:T.DoubleSide}),-5,0,0),M(new T.TorusGeometry(83,2.4,10,60).rotateY(PI/2),tint(C.wine),-96,0,0),box(40,16,60,tint('#4a1a2a'),-122,78,0))},
 bumper:()=>G(box(30,54,190,tint(C.wine),-21,-2,0),box(70,40,176,tint(C.wine),-66,26,0),box(4,26,96,tint(C.ink),-5,0,0),...[-1,1].map(z=>box(8,16,34,tint('#fff1c9'),-6,14,z*72)),box(60,34,150,tint('#4a1a2a'),-116,62,0),...[-1,1].map(z=>wheel3(-70,-30,z*92,30)),box(34,8,196,tint(C.ink),-18,-32,0)),
 car:()=>G(M(slab(round(200,126,26),8),tint(C.cream)).rotateX(-PI/2).translateZ(-14),M(slab(round(170,112,20),34),tint('#4a1a2a')).rotateX(-PI/2).translateZ(-50),M(slab(round(270,134,34),34),tint(C.wine)).rotateX(-PI/2).translateZ(-88),...[-82,82].flatMap(x=>[-1,1].map(s=>wheel3(x,-92,s*60,22)))),
 // under or over the vibration mounts
 drone2:()=>G(box(110,8,60,tint(HL),0,-10,0),...[[-74,56],[74,56],[-74,-56],[74,-56]].flatMap(([x,z])=>[rod([0,-10,0],[x,-8,z],4,tint(HD)),rotor(x,-8,z,26)])),
 plane2:()=>{const s=new T.Shape();s.moveTo(-110,0);s.lineTo(-58,0);s.absarc(0,0,58,PI,0,true);s.lineTo(110,0);s.lineTo(110,96);s.lineTo(-110,96);return G(M(slab(s,6),tint(HL)).rotateX(-PI/2).translateZ(3),box(220,60,6,tint(C.cream),0,36,-94),box(220,10,8,tint(HX),0,14,-88),...[-1,0,1].map(x=>M(slab(round(38,30,12),2),tint('#4a1a2a'),x*68,44,-91)),...[-1,1].map(x=>box(30,4,6,tint(C.camel),x*66,5,-6)))},
 rover2:()=>G(box(170,12,120,tint(HL),0,-10,0),box(130,28,84,tint(C.cream),0,-30,0),...[-62,0,62].flatMap(x=>[-1,1].map(s=>wheel3(x,-58,s*70,18)))),
 bench:()=>G(...[[-62,-34],[62,-34],[-62,34],[62,34]].map(([x,z])=>cyl(17,60,tint(HL),x,-32,z)),box(150,8,8,tint(HD),0,-50,-34),box(150,8,8,tint(HD),0,-50,34)),
 pack:()=>G(box(190,8,110,tint(HX),0,-8,0),box(190,26,6,tint(HL),0,2,-56),...[-1,1].map(x=>box(6,26,110,tint(HL),x*95,2,0))),
 quad2:()=>G(box(120,26,76,tint(HL),0,17,0),box(80,12,50,tint(C.wine),0,36,0),...[[-88,66],[88,66],[-88,-66],[88,-66]].flatMap(([x,z])=>[rod([0,20,0],[x,28,z],4,tint(HD)),rotor(x,28,z,30)])),
 stand:()=>G(box(160,44,150,tint(HL),0,-27,0),box(168,6,158,tint(HX),0,-8,0)),
 pump:()=>G(box(230,8,120,tint(HX),26,-8,0),cyl(28,54,tint(C.wine),112,28,0).rotateX(PI/2),cyl(12,26,tint(HD),112,28,38).rotateX(PI/2),cyl(9,70,met(C.steel),112,76,0),cyl(9,60,met(C.steel),112,24,-54).rotateX(PI/2),cyl(15,5,tint(C.camel),112,58,0),cyl(15,5,tint(C.camel),112,104,0)),
 cradle:()=>G(box(180,8,96,tint(HL),0,-8,0),...[-1,1].map(x=>box(8,50,96,tint(HX),x*90,14,0))),
 rack:()=>G(box(176,8,104,tint(HX),0,-8,0),...[-1,1].flatMap(x=>[-1,1].map(z=>box(9,130,9,tint(HD),x*84,54,z*47))),...[-1,1].flatMap(x=>Array.from({length:6},(_,i)=>box(2,4,9.4,tint(C.cream),x*79,8+i*20,47)))),
 car2:()=>G(M(slab(round(210,140,26),8),tint(C.cream)).rotateX(-PI/2).translateZ(-12),M(slab(round(180,124,20),36),tint('#4a1a2a')).rotateX(-PI/2).translateZ(-50),...[-1,1].map(z=>box(180,5,6,tint(C.ink),0,3,z*60))),
 gantry:()=>G(...[-1,1].flatMap(x=>[-1,1].map(z=>box(10,136,10,tint(HL),x*58,-66,z*26))),box(150,8,96,tint(HX),0,-138,0)),
 sat2:()=>G(M(new T.CylinderGeometry(84,84,40,6),tint(C.camel),0,-24,0),...[-1,1].map(s=>box(100,3,60,tint('#4a1a2a'),s*128,-24,0)),...[-1,1].flatMap(s=>[-1,0,1].map(i=>box(1.5,3.6,60,tint(C.camel),s*128+i*32,-24,0)))),
 fairing:()=>G(cyl(76,16,tint(C.cream),0,-13,0),M(new T.LatheGeometry([V(78,-8),V(78,60),V(70,96),V(50,130),V(22,156),V(1,164)],48,PI*.62,PI*1.15),mat(C.cream,{side:T.DoubleSide,transparent:true,opacity:.55}),0,0,0)),
 range:()=>G(cyl(26,50,tint(HL),0,-30,0),...[0,1,2].map(i=>{const a=i*PI*2/3+.5;return rod([0,-40,0],[Math.cos(a)*76,-96,Math.sin(a)*76],6,tint(HD))}))};
const asHost=(g,x=0,y=0,z=0)=>{g.position.set(x,y,z);g.traverse(o=>o.userData.host=1);return g};
function support(d,o,sh){const v={L:d.length,w:d.width,t:d.thickness},{L,w,t}=v,n=sh.n,W=w+(n-1)*sh.gap,g=new T.Group(),posed=new T.Group(),part=new T.Group(),m=met(metal[d.material]),grp=l=>{const q=G(...l.map(x=>bit(x,v,m)));q.position.x=-L/2;return q};
  const all=pieces(sh),arms=grp(all.filter(q=>q.arm)),root=grp(sh.root),tip=grp([...(sh.mid||[]),...sh.tip]);part.add(root,arms,tip);posed.add(part);posed.rotation.z=sh.pose==='up'?PI/2:sh.pose==='down'?-PI/2:0;g.add(posed);
  const at=sh.pose==='up'?[0,-L/2,0]:sh.pose==='down'?[0,L/2,0]:[-L/2,0,0];g.add(asHost(hosts[sh.host](),...at));
  for(const q of sh.root)if(q.p&&q.n==='x')for(const[u,h]of q.holes){const s=screw(0,0,0,3.4);s.rotation.z=-PI/2;s.position.set(ev(q.at[0],v)+ev(q.p[2],v)/2-L/2,ev(q.at[1],v)+ev(h,v),ev(q.at[2],v)+ev(u,v));posed.add(s)}
  if(!o.fea){const p=pay(sh.pay),q=sh.tip[0],x=ev(q.at[0],v)-L/2;if(sh.pose==='up')p.position.set(0,L/2+4,0);else if(sh.pose==='down'){p.position.set(0,-L/2-4,0);p.rotation.x=PI}else if(sh.pay==='tool')p.position.set(x,-2,0);else if(sh.under){p.position.set(x,low(q,v,-1),0);p.rotation.x=PI}else if(sh.pay==='panel')p.position.set(L/2+8,-29,0);else p.position.set(x,low(q,v,1),0);g.add(p)}
  if(o.load){const x=L/2-6,y=t/2+(o.fea?2:sh.pose==='out'&&!sh.under&&sh.pay!=='panel'?48:4);posed.add(arrow([x,y+58,0],[x,y,0],C.wine,1.9))}
  if(o.dims){const y=-t/2-(sh.pose==='out'?16:14),z=W/2+16,kx=sh.pose==='out'?-L*.1:-L*.3;posed.add(dim([-L/2,y,z],[L/2,y,z],`${L} mm`),dim([kx,0,-W/2],[kx,0,W/2],n>1?`${n} strips, ${+(w/n).toFixed(1)} mm each`:`${w} mm`,8),dim([L*.2,-t/2,W/2+4],[L*.2,t/2,W/2+4],`${t} mm thick`,8))}
  g.userData={part,posed,strips:Array.from({length:n},(_,i)=>(i-(n-1)/2)*(w/n+sh.gap)),hide:[arms,tip],size:Math.max(L,105)*sh.size*(sh.pose==='up'?1.12:.92)};return g}
const ribbon=(pts,w)=>{const pos=[],ix=[];pts.slice(1).forEach((b,i)=>{const a=pts[i],k=i*4;pos.push(a[0],a[1],-w/2,a[0],a[1],w/2,b[0],b[1],-w/2,b[0],b[1],w/2);ix.push(k,k+1,k+2,k+1,k+3,k+2)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g};
/* the soft parts, built from y = 0 to H */
const soft={
 coil:(H,wire,tn)=>M(new T.TubeGeometry(new Helix(8.5,H,tn),tn*22,wire,8),met('#a8323f')),
 cone:(H,wire,tn)=>{class C2 extends T.Curve{getPoint(k,o=V3()){const a=k*tn*PI*2,r=15-8*k;return o.set(Math.cos(a)*r,k*H,Math.sin(a)*r)}}return M(new T.TubeGeometry(new C2(),tn*24,wire,8),met('#a8323f'))},
 big:(H,wire)=>M(new T.TubeGeometry(new Helix(34,H,4.5),150,wire*1.9,10),met('#a8323f')),
 ball:H=>M(new T.SphereGeometry(H*.5,24,16).scale(.78,1,.78),mat(C.wine,{roughness:.6}),0,0,0).translateY(H/2),
 puck:H=>G(cyl(11,H*.72,mat(C.ink,{roughness:.8}),0,H/2,0),cyl(12.5,2,met(C.steel),0,H*.12,0),cyl(12.5,2,met(C.steel),0,H*.88,0)),
 rope:H=>G(...[-6,0,6].map(z=>M(new T.TorusGeometry(H*.43,1.7,10,40).scale(1.05,1,1),met('#7d6f6a'),0,H/2,z)),box(12,4,22,met(C.camel),0,2,0),box(12,4,22,met(C.camel),0,H-2,0)),
 helix:H=>{class C3 extends T.Curve{getPoint(k,o=V3()){const a=k*9*PI*2;return o.set((k-.5)*104,H/2+Math.sin(a)*H*.44,Math.cos(a)*H*.44)}}return G(M(new T.TubeGeometry(new C3(),260,1.8,8),met('#7d6f6a')),box(112,4,9,met(C.camel),0,2,0),box(112,4,9,met(C.camel),0,H-2,0))},
 bellow:H=>M(new T.LatheGeometry([...Array(25)].map((_,i)=>V(12+4.5*Math.sin(i/24*PI*6),i/24*H)),32),mat(C.ink,{roughness:.6,side:T.DoubleSide})),
 leaf:(H,wire,tn,x)=>{const s=Math.sign(x)||1,pts=[...Array(21)].map((_,i)=>{const a=i/20*PI;return V3(s*Math.sin(a)*22,H/2-Math.cos(a)*H/2,0)});const g=new T.BufferGeometry(),pos=[],ix=[];pts.forEach((p,i)=>{pos.push(p.x,p.y,-16,p.x,p.y,16);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k)}});g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return G(M(g,mat('#a8323f',{metalness:.7,roughness:.35,side:T.DoubleSide})))},
 blade:H=>{return G(M(ribbon([[-9,0],[9,0],[9,H*.2],[-9,H*.4],[9,H*.6],[-9,H*.8],[-9,H],[9,H]],22),mat('#a8323f',{metalness:.7,roughness:.35,side:T.DoubleSide})))},
 strut:(H,wire)=>null};
function floatMount(d,o,sh){const g=new T.Group(),base=new T.Group(),top=new T.Group(),flex=new T.Group(),H=sh.H,s=sh.hang?-1:1,v={L:0,w:0,t:0},wire=1.1+Math.sqrt(d.stiffness/6000)*2.1,turns=Math.round(8-d.stiffness/6000*3),am=met(metal.aluminum),bm=met('#8a7c78');
  const B=G(...sh.base.map(q=>bit(q,v,bm))),P=G(...sh.tray.map(q=>bit(q,v,am)));base.add(B,asHost(hosts[sh.host](),0,s<0?3:-3,0));top.add(P);const q=pay(sh.pay);q.scale.setScalar(sh.ps||1.2);const tk=Math.max(...sh.tray.filter(q=>q.p&&q.n==='y').map(q=>q.p[2]))/2;if(s<0&&!sh.up){q.rotation.x=PI;q.position.y=-tk}else q.position.y=tk;top.add(q);
  if(sh.soft==='strut')sh.at.forEach(([x,z],i)=>{const j=(i+(i%2?1:-1)+6)%6,a=[x*1.05,0,z*1.05],q=sh.at[i],k=sh.at[j],b=[(q[0]*.72+k[0]*.28)*.72,H,(q[1]*.72+k[1]*.28)*.72];flex.add(rod(a,b,2,met(C.steel)));const A=V3(...a),D=V3(...b).sub(A),len=D.length(),c=M(new T.TubeGeometry(new Helix(5.2,len*.56,6),120,wire*.8,8),met('#a8323f'));c.position.copy(A).addScaledVector(D,.22);c.quaternion.setFromUnitVectors(V3(0,1,0),D.normalize());flex.add(c)});
  else for(const[x,z]of sh.at){const e=G(soft[sh.soft](H,wire,turns,x));e.position.set(x,0,z);flex.add(e)}
  const turned=G(flex);if(s<0)flex.rotation.x=PI;top.position.y=s*H;g.add(base,turned,top);
  if(o.dims){const x=Math.max(...sh.tray.map(q=>q.p&&q.n==='y'?q.p[0]/2:0))+16;g.add(dim([x,0,30],[x,s*H,30],`k = ${d.stiffness} N/m`,9));const l=label(`ζ = ${d.damping}`,9);l.position.set(-x*.2,s*H*.45,Math.max(...sh.tray.map(q=>q.p&&q.n==='y'?q.p[1]/2:0))+16);g.add(l)}
  const pB=B.clone(),pT=P.clone();pT.position.y=s*H;g.userData={part:G(pB,pT),size:Math.max(...[...sh.base,...sh.tray].map(q=>q.p?Math.max(q.p[0],q.p[1]):0))*1.36+34,H,set:(y0,y1)=>{base.position.y=y0;top.position.y=s*H+y1;turned.position.y=y0;turned.scale.y=(H+s*(y1-y0))/H}};return g}
/* what sits around the cooling sheets. m = flat middle, w = width, lo = lowest point */
const around={
 post:({w})=>G(cyl(11,300,tint(HX),0,-20,-34).rotateX(0),box(110,90,24,tint(C.cream),0,0,-22),box(26,6,24.6,tint(C.wine),0,34,-22)),
 robot:({m,w,lo})=>G(box(m+34,20,w+20,tint(HL),0,-34,0),...[-1,1].flatMap(x=>[-1,1].map(z=>wheel3(x*(m/2+10),-46,z*(w/2+8),24)))),
 radio:({m})=>G(box(m*.86,10,120,tint(HD),0,-14,0),...[-1,1].map(z=>box(m*.86,30,8,tint(HL),0,2,z*60)),cyl(4,120,tint(C.ink),m/2+66,0,-44).rotateZ(PI/2)),
 cells:({m,w})=>G(...[-1,0,1].flatMap(i=>[-2,-1,0,1,2].map(j=>cyl(11,52,tint((i+j)%2?C.wine:C.camel),i*27,-34,j*(w/5.4)))),box(m+10,5,w,tint(HD),0,-62,0)),
 vision:({w})=>G(box(70,46,90,tint(C.ink),0,-34,0),cyl(20,34,tint(HD),0,-34,60).rotateX(PI/2),cyl(16,1.5,mat('#8c4a5a',{roughness:.05}),0,-34,78).rotateX(PI/2),cyl(8,60,tint(HX),0,-84,0)),
 modem:({m,w})=>G(box(m*.8,24,w*.8,tint(C.cream),m*.05,-22,0),...[-1,1].map(z=>cyl(3.4,90,tint(C.ink),m*.36,18,z*w*.36)),...[0,1,2].map(i=>box(5,3,1,tint(C.wine),-20+i*12,-22,w*.4))),
 led:({m,w,lo})=>G(...[-1,1].flatMap(x=>[-2,-1,0,1,2].map(z=>cyl(9,4,new T.MeshBasicMaterial({color:'#fff1c9'}),x*20,-5,z*w/5.6))),cyl(3,90,tint(C.ink),0,52,-w*.36)),
 gateway:({m,w})=>G(box(m+70,34,w+16,tint(HL),0,-42,0),...[0,1,2,3,4].map(i=>cyl(7,10,tint(C.camel),-50+i*25,-42,w/2+10).rotateX(PI/2))),
 avionics:({m,w})=>G(box(m-8,30,w-16,tint(C.wine),0,26,0),...[-3,-2,-1,0,1,2,3].map(i=>box(m-20,2,3,tint(C.dark),0,42,i*w/8))),
 psu:({m,w,lo})=>G(box(m+90,6,w+16,tint(HX),0,lo-6,0),...[-1,1].map(x=>cyl(11,26,tint(C.wine),x*16,lo+12,w*.2)),box(30,18,40,tint(C.ink),0,lo+8,-w*.2)),
 gpu:({m,w})=>G(box(m+56,4,w+20,tint('#4a1a2a'),0,-26,0),...[-1,1].flatMap(x=>[0,1,2,3].map(i=>box(8,12,34,tint(C.ink),x*(m/2-8),-18,-w*.36+i*w*.24))),box(m*.7,8,8,tint(C.camel),0,-26,w/2+12)),
 radarbox:({m,w,lo})=>G(box(m-6,-lo+6,w-10,tint(C.cream),0,lo/2-5,0),box(m*.72,1.5,4,tint(C.camel),0,lo*.35,w/2-4),box(m*.72,1.5,4,tint(C.camel),0,lo*.65,w/2-4)),
 cabinet:({m,w})=>{const h=w+50,W2=m+90;return G(box(W2,h,6,tint(HL),0,0,-52),box(W2,6,96,tint(HX),0,-h/2,-6),box(W2,6,96,tint(HX),0,h/2,-6),box(6,h,96,tint(HX),-W2/2,0,-6),...[0,1,2].map(i=>box(30,3,3,tint(C.ink),W2*.3,h*.4-i*9,-47)))},
 skin:({m,w})=>{const g=new T.CylinderGeometry(260,260,w+90,60,1,true,-.62,1.24);return G(M(g,tint(C.cream,{side:T.DoubleSide,transparent:true,opacity:.92}),0,0,0).rotateX(-PI/2).translateY(0).translateZ(-274),...[-1,1].map(z=>M(new T.TorusGeometry(254,5,8,60,1.24).rotateZ(PI/2-.62),tint(HX),0,-274,z*(w/2+30))))},
 radio2:({m,w})=>G(box(m+90,8,w+20,tint(HX),0,-34,0),...[-1,1].flatMap(x=>[-1,0,1].map(z=>cyl(8,38,tint(z?C.wine:C.camel),x*(m/2+34),-12,z*w*.3)))) };
function sheet(d,o,r,sh){const{length:L,width:w,thickness:t}=d,g=new T.Group(),part=new T.Group(),m=met(metal[d.material]),F=foldPath(sh,L),posed=new T.Group();
  if(!r){for(const s of F.segs){let q;if(s.mid){const a=round(s.len,w,sh.L.length||sh.R.length?.5:8);for(const x of[-1,1])for(const y of[-1,1])hole(a,x*(s.len/2-9),y*(w/2-9),2.2);q=M(slab(a,Math.max(.4,t-.7)),m);q.rotation.x=-PI/2;q.position.y=-t/2+.35}else{q=box(s.len,t,w,m,(s.x+s.x2)/2,(s.y+s.y2)/2,0);q.rotation.z=s.a*PI/180}part.add(q);if(!s.mid&&s.len>9.5)part.add(cyl(t/2,w,m,s.u0<.5?s.x2:s.x,s.u0<.5?s.y2:s.y,0,t/2,14).rotateX(PI/2))}}
  else{const nx=r.nx,ny=r.ny,q=new T.Color(),lo=o.lo??r.min,hi=o.hi??r.max;for(const side of[1,-1]){const P2=[],c=[],ix=[];for(let i=0;i<nx;i++){const[x,y,a]=F.at(i/(nx-1));for(let j=0;j<ny;j++){P2.push(x-Math.sin(a)*side*t/2,y+Math.cos(a)*side*t/2,(j/(ny-1)-.5)*w);ramp((r.T[i*ny+j]-lo)/(hi-lo),q);c.push(q.r,q.g,q.b);if(i&&j){const k=i*ny+j;ix.push(k,k-1,k-ny,k-1,k-ny-1,k-ny)}}}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P2,3));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.setIndex(ix);b.computeVertexNormals();part.add(M(b,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide})))}}
  posed.add(part);const pad=o.pad||40,ph=pad>40?1.6:0;
  if(r){const q=pad/2,pts=[[-q,-q],[q,-q],[q,q],[-q,q],[-q,-q]].map(([x,z])=>V3(x,t/2+.8,z));posed.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:C.ink})))}else{if(ph)posed.add(box(pad,1.6,pad,met('#c07a55'),0,t/2+.8,0));const chip=G(box(40,6,40,mat(C.ink),0,0,0),box(26,1,26,met(C.steel),0,3.4,0),...[-1,1].flatMap(s=>[-12,-4,4,12].map(z=>box(4,1.4,2,met(C.camel),s*21,-2,z))));chip.position.y=t/2+3.2+ph;posed.add(chip)}
  const lo2=Math.min(...F.segs.flatMap(s=>[s.y,s.y2])),wall=sh.pose==='wall'||sh.pose==='wallv',info={m:F.mid,w,lo:lo2};for(const x of[-1,1])for(const z of[-1,1])posed.add(screw(x*(F.mid/2-9),t/2,z*(w/2-9),3.4),...(lo2<-8?[]:[cyl(4,16,mat(C.camel),x*(F.mid/2-9),-t/2-8,z*(w/2-9))]));
  if(wall){posed.rotation.x=PI/2;if(sh.pose==='wallv'){posed.rotation.order='ZXY';posed.rotation.set(PI/2,0,PI/2)}}
  const H2=around[sh.host](info);(sh.pose==='wallv'?posed:g).add(asHost(H2));g.add(posed);
  if(o.air)for(let i=0;i<12;i++){const a=arrow([0,0,0],[0,20,0],C.rose,.9);a.userData.rise=i/12;a.position.set((i%4-1.5)*F.mid/3.6,(wall?-w*.2:t/2+4),wall?((i/4|0)-1)*9+8:((i/4|0)-1)*w/3.4);g.add(a)}
  if(o.dims){const flat=!sh.L.length&&!sh.R.length;if(flat)posed.add(dim([-L/2,t/2+2,w/2+16],[L/2,t/2+2,w/2+16],`${L} mm`,11));else{const l=label(`${L} mm of sheet`,11);l.position.set(0,t/2+4,w/2+16);posed.add(l)}posed.add(dim([F.mid/2-4,t/2+3,-w/2],[F.mid/2-4,t/2+3,w/2],`${w} mm`,11));const k=label(`${t} mm thick`,10);k.position.set(-F.mid/2,t/2+8,w/2+6);posed.add(k)}
  const xs=F.segs.flatMap(s=>[s.x,s.x2]);g.userData={part,size:Math.max(Math.max(...xs)-Math.min(...xs),w)*1.12};return g}

export const kit={get all(){return{T,mat,met,tint,box,cyl,M,G,round,hole,slab,label,dim,arrow,ramp,C,metal,screw,rotor,rod,V3,pay,hosts,HX,HL,HD}}};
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
  show(type,design,{mode='part',payload='box',sim=null,pad=40,lo,hi,mission=null,shape=null}={}){
    if(this.g){this.scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.label&&o.material?.map){o.material.map.dispose()}})}
    this.anim=null;let g;const d=design,dims=mode==='part';
    if(build3[type]){g=build3[type](d,mission.requirements,{mode,sim,dims,still:this.still});this.anim=g.userData.anim||null}
    else if(type==='structure'){const fea=mode==='fea'&&sim,so={payload,dims,fea,load:mode!=='part',plain:fea};g=shape?support(d,so,shape):structure(d,so);if(fea&&shape){g.userData.hide.forEach(q=>q.visible=false);const fs=g.userData.strips.map(z=>{const f=feaMesh(sim);f.o.position.z=z;g.userData.posed.add(f.o);return f});this.anim=t=>{const k=this.still?1:.5-.5*Math.cos(t*1.6);fs.forEach(f=>f.pose(k))};this.scale=fs[0].amp}
      else if(fea){g.userData.part.visible=false;const f=feaMesh(sim);g.add(f.o);const ar=g.children.find(c=>c.children?.length===2&&c.quaternion.w===0);this.anim=t=>f.pose(this.still?1:.5-.5*Math.cos(t*1.6));this.scale=f.amp}}
    else if(type==='isolation'){g=shape?floatMount(d,{payload,dims},shape):mount(d,{payload,dims});if(mode==='motion'&&mission){const q=mission.requirements,fn=Math.sqrt(d.stiffness/q.payload)/2/PI,r=q.frequency/fn,z=d.damping,re=1-r*r,im=2*z*r,Tm=Math.sqrt((1+im*im)/(re*re+im*im)),ph=Math.atan2(im,1)-Math.atan2(im,re);this.anim=t=>{const w=t*(this.still?0:9);g.userData.set(Math.sin(w)*6,Math.sin(w+ph)*6*Tm)}}}
    else{const hot=(mode==='heat'||mode==='fix')&&sim;g=shape?sheet(d,{dims,pad,air:hot,lo,hi},hot?sim:null,shape):plate(d,{dims,pad,air:hot,lo,hi},hot?sim:null);if(hot)this.anim=t=>g.children.forEach(c=>{if(c.userData.rise===undefined)return;const k=(c.userData.rise+t*.35)%1;c.userData.y0??=c.position.y;c.position.y=c.userData.y0+k*(shape?.pose?.startsWith('wall')?90:34);c.scale.setScalar(Math.sin(k*PI)*.9+.01)})}
    this.g=g;this.scene.add(g);g.updateMatrixWorld(true);const B=new T.Box3();g.traverse(o=>{if(o.isMesh&&!o.userData.label&&!o.userData.host)B.expandByObject(o)});this.c=B.getCenter(new T.Vector3());if(g.userData.center)this.c.set(...g.userData.center);this.size=g.userData.size;this.part=g.userData.part;this.type=type;this.design=d}
  draw(w,h,a=this.a,b=this.b){const f=this.size*(w/h<1.15?1.35:1)/this.zoom,D=f/2/Math.tan(14*PI/180)*1.12/Math.min(1,w/h/1.25);this.cam.aspect=w/h;this.cam.position.set(this.c.x+Math.sin(a)*Math.cos(b)*D,this.c.y+Math.sin(b)*D,this.c.z+Math.cos(a)*Math.cos(b)*D);this.cam.lookAt(this.c);this.cam.updateProjectionMatrix();this.r.render(this.scene,this.cam)}
  loop(now){requestAnimationFrame(this.loop);const c=this.canvas;if(!this.g||!c.isConnected)return;const q=c.getBoundingClientRect();if(q.bottom<0||q.top>innerHeight||!q.width)return;const w=c.clientWidth,h=c.clientHeight,p=Math.min(devicePixelRatio||1,1.75);if(this.w!==w||this.h!==h||this.p!==p){this.w=w;this.h=h;this.p=p;this.r.setPixelRatio(p);this.r.setSize(w,h,false)}
    const t=(now-this.t0)/1000;if(this.spin&&!this.still)this.a+=.0022;this.anim?.(t);this.draw(w,h)}
  thumb(type,design,payload,w=480,h=300,shape=null,mission=null){this.w=0;this.show(type,design,{payload,shape,mission});this.scene.remove();this.g.traverse(o=>{if(o.userData.label)o.visible=false});this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.draw(w,h,this.g.userData.view?.[0]??.78,this.g.userData.view?.[1]??.44);return this.canvas.toDataURL('image/webp',.86)}
  // flat views for the drawing: front, top and end, each with its real size
  flat(type,design,mission){this.w=0;this.show(type,design,{mode:'part',mission});const g=this.g,B=new T.Box3();g.traverse(o=>{if(o.userData.label||o.userData.host)o.visible=false});g.children.forEach(c=>{if(c!==this.part&&!c.userData.host&&c.type!=='Group')c.visible=!!c.isMesh});this.part.traverse(o=>{if(o.isMesh)B.expandByObject(o)});const s=B.getSize(new T.Vector3()),c=B.getCenter(new T.Vector3()),k=g.scale.x;this.r.setPixelRatio(1);const sh=this.r.shadowMap.enabled;return[['x','y',[0,0,1],[0,1,0]],['x','z',[0,1,0],[0,0,-1]],['z','y',[1,0,0],[0,1,0]]].map(([a,b,d,u])=>{const w=s[a]*1.02,h=s[b]*1.02,W=Math.round(w>h?900:Math.max(60,900*w/h)),H=Math.round(w>h?Math.max(60,900*h/w):900),q=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,2000);q.up.set(...u);q.position.copy(c).add(new T.Vector3(...d).multiplyScalar(800));q.lookAt(c);this.r.setSize(W,H,false);this.r.render(this.scene,q);return{url:this.canvas.toDataURL('image/png'),w:s[a]/k,h:s[b]/k}})}
  // binary STL of the made part, in millimetres
  stl(){const tri=[],v=[0,1,2].map(()=>new T.Vector3()),n=new T.Vector3(),e=new T.Vector3();this.part.updateMatrixWorld(true);const inv=this.part.matrixWorld.clone().invert();this.part.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index,mt=inv.clone().multiply(o.matrixWorld),flip=mt.determinant()<0,c=ix?ix.count:p.count;for(let i=0;i<c;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(mt);const[a,b,d]=flip?[v[0],v[2],v[1]]:v;n.copy(b).sub(a).cross(e.copy(d).sub(a)).normalize();tri.push([n.x,-n.z,n.y,...[a,b,d].flatMap(q=>[q.x,-q.z,q.y])])}});const buf=new DataView(new ArrayBuffer(84+tri.length*50));buf.setUint32(80,tri.length,true);tri.forEach((r,i)=>r.forEach((x,j)=>buf.setFloat32(84+i*50+j*4,x,true)));return new Blob([buf],{type:'model/stl'})}
}
export function scad(type,d,title,shape){if(shape)return shapeScad(type,shape,d,title);const head=`// ${title}\n// Made with guppyfish. Open in OpenSCAD (free) and change the numbers. Units are mm.\n$fn = 64;\n`;
  if(type==='structure')return head+`length = ${d.length};\nwidth = ${d.width};\nthickness = ${d.thickness};\nflange = 5;\nbolt = 4.8;   // hole for an M4 bolt with room\n\nmodule arm() difference() {\n  translate([0, -width/2, -thickness/2]) cube([length, width, thickness]);\n  for (x = [length - width*0.32, length - width*0.32 - max(9, width*0.6)])\n    translate([x, 0, 0]) cylinder(d = max(3.2, width*0.22), h = thickness*3, center = true);\n}\nmodule wall_plate() {\n  h = max(38, thickness*4); w = width + 26;\n  difference() {\n    translate([-flange, -w/2, -h/2]) cube([flange, w, h]);\n    for (y = [-w/2 + 7, w/2 - 7], z = [-h/2 + 7, h/2 - 7])\n      translate([-flange/2, y, z]) rotate([0, 90, 0]) cylinder(d = bolt, h = flange*3, center = true);\n  }\n}\nunion() { arm(); wall_plate(); }\n`;
  if(type==='thermal')return head+`length = ${d.length};\nwidth = ${d.width};\nthickness = ${d.thickness};\n\ndifference() {\n  translate([-length/2, -width/2, 0]) cube([length, width, thickness]);\n  for (x = [-length/2 + 9, length/2 - 9], y = [-width/2 + 9, width/2 - 9])\n    translate([x, y, 0]) cylinder(d = 4.4, h = thickness*3, center = true);\n}\n`;
  return head+`// Total spring stiffness ${d.stiffness} N/m, so each of the four springs is ${d.stiffness/4} N/m. Damping ratio ${d.damping}.\nw = 118; d = 92; plate = 7; gap = 34;\nmodule base() difference() {\n  translate([-w/2, -d/2, 0]) cube([w, d, plate]);\n  for (x = [-52, 52], y = [-39, 39]) translate([x, y, 0]) cylinder(d = 6, h = plate*3, center = true);\n}\nmodule tray() translate([-46, -36, plate + gap]) cube([92, 72, 5]);\nbase(); tray();\n`}
export {materials};
