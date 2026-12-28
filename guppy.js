// The mascot: part cargo plane, part guppy. Built facing right (+x). The nose opens like a mouth.
import * as T from './vendor/three.module.min.js';
import {merge,lathe,box,plate} from './rockets.js';
const WINE='#8a1c34',CREAM='#fbf3e4',CAMEL='#cf9f55',ROSE='#c4626a',INK='#2c0a14',SAND='#dfbf96';
const lie=g=>g.rotateZ(-Math.PI/2);
export function makeGuppy(base){
  // the swim: a wave runs from nose to tail through every painted part
  const U={ph:{value:0},am:{value:1}},paint=base.clone();paint.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float ph,am;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=sin(position.x*1.5+ph)*.30*am*(1.-smoothstep(-2.1,1.3,position.x));')};
  const bend=x=>{let k=(x+2.1)/3.4;k=Math.min(1,Math.max(0,k));k=1-k*k*(3-2*k);return Math.sin(x*1.5+U.ph.value)*.30*U.am.value*k};
  const g=new T.Group(),add=(prims,to=g)=>{const m=new T.Mesh(merge(prims),paint);to.add(m);return m},PI=Math.PI;
  // one smooth outline from tail to lips, spun into a skin. Everything ahead of the mouth corner can bend.
  const pts=[[.1,-2.05],[.26,-1.75],[.5,-1.35],[.78,-.85],[.99,-.3],...Array.from({length:13},(_,i)=>{const a=i/12*PI/2;return[i<12?1.08*Math.cos(a):0,.25+1.78*Math.sin(a)**.94]})],mir=[...pts,...pts.slice(0,-1).reverse().map(([r,x])=>[-r,x])];
  const line=new T.CatmullRomCurve3(mir.map(([r,x])=>new T.Vector3(x,r,0)),false,'centripetal'),raw=(line.arcLengthDivisions=3000,line.getSpacedPoints(480)),tip=raw.reduce((b,p,i)=>p.x>raw[b].x?i:b,0),all=raw.slice(0,tip+1).map(p=>[p.x,Math.max(0,p.y)]);all[tip][1]=0;
  const X0=.86,cut=all.findIndex(p=>p[0]>=X0),body=all.slice(0,cut+1).filter((_,i)=>i%4===cut%4||i===0),head=all.slice(cut).filter((_,i,a)=>i%2===0||i===a.length-1),rAt=x=>{const k=all.findIndex(p=>p[0]>=x);return all[k<0?all.length-1:k][1]};
  const skin=[...all.slice(cut-6,cut).filter((_,i)=>i%2===0),...head],inner=skin.map(([x,r],i)=>{const u=i/(skin.length-1);return[x-.055*u*u,Math.max(0,r-.06)]});
  const sheet=(P,a0,a1,n,col,flip=1)=>{const v=[],nr=[],c=[],ix=[],k=new T.Color();P.forEach(([x,r],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dr=b[1]-a[1],l=Math.hypot(dx,dr)||1,end=r<1e-4&&x>1;for(let j=0;j<=n;j++){const t=a0+(a1-a0)*j/n,y=Math.sin(t),z=Math.cos(t);v.push(x,r*y,r*z);nr.push(end?flip:-dr/l*flip,end?0:dx/l*y*flip,end?0:dx/l*z*flip);k.set(typeof col==='function'?col(i/(P.length-1),t):col);c.push(k.r,k.g,k.b);if(i<P.length-1&&j<n){const o=i*(n+1)+j;flip>0?ix.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2):ix.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1)}}});const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('normal',new T.Float32BufferAttribute(nr,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);return q};
  const wet=paint.clone();wet.onBeforeCompile=paint.onBeforeCompile;if('roughness'in wet)wet.roughness=.72;if('clearcoat'in wet)wet.clearcoat=.12;if('envMapIntensity'in wet)wet.envMapIntensity=.35;
  const put=(q,m0=paint)=>{const m=new T.Mesh(q,m0);g.add(m);return m};
  put(sheet(body,0,PI,56,WINE));put(sheet(body,PI,PI*2,56,CREAM));
  // the throat narrows into the dark
  const deep=new T.Color('#1a050b'),pink=new T.Color('#7d2436'),mixc=new T.Color(),gum=u=>mixc.copy(deep).lerp(pink,Math.max(0,Math.min(1,u))).clone();
  put(sheet(Array.from({length:18},(_,i)=>{const u=i/17;return[X0-1.5*(1-u),(rAt(X0)-.058)*(1-(1-u)**1.35)]}),0,PI*2,64,u=>gum(u*.40-.05),-1),wet);
  // each jaw follows a curved spine, so the skin stretches at the corner instead of tearing
  const parts=[],ST=56,spine={up:[],lo:[]},X1=1.78;
  const bendTo=x=>{for(const s of[1,-1]){const S=s>0?spine.up:spine.lo;S.length=0;let px=X0,py=s*.66,h=(2.14-X0)/ST;for(let i=0;i<=ST;i++){const X=X0+h*i,k=Math.min(1,Math.max(0,(X-X0)/(X1-X0))),a=s*x*1.22*k*k*(3-2*k);S.push([px,py,a]);px+=h*Math.cos(a);py+=h*Math.sin(a)}}};
  const at=(s,x)=>{const S=s>0?spine.up:spine.lo,u=Math.min(ST-1e-4,Math.max(0,(x-X0)/(2.14-X0)*ST)),i=Math.floor(u),f=u-i,a=S[i],b=S[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]};
  const bendy=(q,s,m0)=>{const m=put(q,m0);m.frustumCulled=false;parts.push({q,s,p:q.attributes.position.array.slice(),n:q.attributes.normal.array.slice()});return m};
  const lip=(s,col)=>{const half=skin.map(([x,r],i)=>[x-.028,r-.03]).filter(([x,r],i,a)=>x>X0+.02&&(r>.16||i===a.length-1)).map(([x,r],i,a)=>[x,i===a.length-1?0:r]),P=[...half,...half.slice(0,-1).reverse().map(([x,r])=>[x,-r])],c=new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,s*.024,z))),n=(c.arcLengthDivisions=3000,190),q=new T.TubeGeometry(c,n,.052,14,false),v=q.attributes.position,nn=q.attributes.normal,k=new T.Color(col),cc=[];for(let i=0;i<=n;i++){const u=i/n,w=Math.min(1,Math.min(u,1-u)*9),e=.12+.88*w*(2-w),o=c.getPointAt(u);for(let j=0;j<=14;j++){const z=i*15+j;v.setXYZ(z,o.x+(v.getX(z)-o.x)*e,o.y+(v.getY(z)-o.y)*e,o.z+(v.getZ(z)-o.z)*e);cc.push(k.r,k.g,k.b)}}q.setAttribute('color',new T.Float32BufferAttribute(cc,3));return q};
  for(const s of[1,-1]){const a0=s>0?0:PI;bendy(sheet(skin,a0,a0+PI,72,s>0?WINE:CREAM),s);bendy(sheet(inner,a0,a0+PI,56,u=>gum(.35+u*.75),-1),s,wet);bendy(lip(s,s>0?'#6d1228':'#e3a99c'),s)}
  const tq=merge([[new T.SphereGeometry(1,36,22).scale(.56,.13,.42).translate(1.14,-.60,0),'#d9707c']]);bendy(tq,-1);
  const eyes=[];const gaze=z=>{const e=new T.Group();add([[new T.SphereGeometry(.3,40,28).scale(1,1,.34).translate(0,0,z*.985),'#fffaf0'],[new T.SphereGeometry(.17,32,22).scale(1,1,.42).translate(.06,0,z*1.035),INK],[new T.SphereGeometry(.06,14,12).translate(.12,.07,z*1.1),'#ffffff']],e);e.position.set(.80,.5,0);g.add(e);eyes.push(e)};gaze(1);gaze(-1);
  let last=-1;const mouth=x=>{x=Math.max(0,x);if(Math.abs(x-last)<.0004)return;last=x;bendTo(x);for(const{q,s,p,n}of parts){const P=q.attributes.position.array,N=q.attributes.normal.array;let lx=NaN,a,c,d;for(let i=0;i<p.length;i+=3){if(p[i]!==lx){lx=p[i];a=at(s,lx);c=Math.cos(a[2]);d=Math.sin(a[2])}const h=p[i+1]-s*.66,o=Math.min(0,lx-X0);P[i]=a[0]+o-h*d;P[i+1]=a[1]+h*c;N[i]=n[i]*c-n[i+1]*d;N[i+1]=n[i]*d+n[i+1]*c}q.attributes.position.needsUpdate=q.attributes.normal.needsUpdate=true}const e=at(1,1.0);eyes.forEach((o,i)=>{o.position.set(.76-Math.sin(e[2])*.10-Math.min(1.2,x)*.07,.5+Math.min(.16,x*.06),(i?-1:1)*Math.min(1.2,x)*.085);o.rotation.z=e[2]*.6})};mouth(0);
  const ports=z=>[0,1,2].map(i=>[new T.SphereGeometry(.1,14,10).scale(1,1,.4).translate(-.65+i*.36,.45,z*(Math.sqrt(rAt(-.65+i*.36)**2-.2025))),SAND]);
  const cheek=z=>[[new T.SphereGeometry(.14,14,10).scale(1,1,.3).translate(.62,-.3,z*1.0),'#e6a397']];
  add([...ports(1),...ports(-1),...cheek(1),...cheek(-1),[plate([[-.75,.7],[-.95,1.65],[-.45,1.75],[.25,1.0]],.12),CAMEL]]);
  const wing=z=>{const w=plate([[-.55,0],[.35,0],[.05,1.5],[-.45,1.5]],.12).rotateX(z*PI/2).translate(0,-.35,z*.85);return[[w,ROSE],[lie(lathe([[0,-.45],[.17,-.3],[.2,.2],[.12,.42],[0,.46]],16)).translate(.2,-.35,z*1.65),CAMEL]]};
  add([...wing(1),...wing(-1)]);
  const props=[1,-1].map(z=>{const m=add([0,1,2].map(i=>[box(.05,.8,.13,0,.2,0).rotateX(i*PI*2/3),INK]));m.position.set(.68,-.35,z*1.65);return m});
  const tail=new T.Group();tail.position.set(-1.95,0,0);add([[plate([[.12,.12],[-.55,.75],[-1.15,1.25],[-.92,.45],[-.86,0],[-.92,-.45],[-1.15,-1.25],[-.55,-.75],[.12,-.12]],.1),ROSE],[plate([[0,.06],[-.8,.5],[-.72,.0],[-.8,-.5],[0,-.06]],.13),WINE]],tail);g.add(tail);
  return{g,open:mouth,
    tick:(t,amp=1)=>{U.ph.value=(t*8)%6283.1853;U.am.value=amp;tail.position.z=bend(-1.95);tail.rotation.y=Math.sin(-2.9+U.ph.value+.9)*.62*amp;props.forEach(p=>p.rotation.x=t*26)}}}

// Soap bubbles that drift up from the mouth
export function makeBubbles(n=48){
  const q=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry(),a=new T.InstancedBufferAttribute(new Float32Array(n*4),4),b=new T.InstancedBufferAttribute(new Float32Array(n),1);
  g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);g.setAttribute('a',a);g.setAttribute('b',b);g.instanceCount=n;
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'attribute vec4 a;attribute float b;varying vec2 v;varying float o;void main(){v=uv*2.-1.;o=b;vec4 p=viewMatrix*vec4(a.xyz,1.);p.xy+=position.xy*a.w;gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec2 v;varying float o;void main(){float d=length(v);if(d>1.||o<=0.)discard;float rim=smoothstep(.55,.97,d)*smoothstep(1.,.95,d);float hi=smoothstep(.24,.08,length((v-vec2(-.36,.42))*vec2(1.,1.4)));float lo=smoothstep(.12,.03,length(v-vec2(.42,-.40)));vec3 c=mix(vec3(1.,.95,.88),vec3(.98,.72,.68),.5+.5*sin(v.x*4.+v.y*3.));gl_FragColor=vec4(mix(c,vec3(1.),hi),(.13+rim*.72+hi*.95+lo*.7)*o);}'}));
  m.frustumCulled=false;m.renderOrder=20;const P=Array.from({length:n},()=>({l:0}));let k=0;
  return{mesh:m,emit(x,y,z,size,vx=0,vy=0,vz=0,life=2.6){const p=P[k++%n];Object.assign(p,{x,y,z,s:size*(.45+Math.random()*.9),vx,vy,vz,l:life*(.7+Math.random()*.5),r:Math.random()*6.3,t:0,rise:size*(3.2+Math.random()*2)})},
    clear(){for(const p of P)p.l=0},
    tick(dt){P.forEach((p,i)=>{if(p.l<=0){b.array[i]=0;return}p.t+=dt;const f=p.t/p.l;if(f>=1){p.l=0;b.array[i]=0;return}const e=Math.exp(-dt*2.2);p.vx*=e;p.vy*=e;p.vz*=e;p.x+=(p.vx+Math.sin(p.t*3+p.r)*p.s*.9)*dt;p.y+=(p.vy+p.rise)*dt;p.z+=(p.vz+Math.cos(p.t*2.4+p.r)*p.s*.9)*dt;a.array.set([p.x,p.y,p.z,p.s*Math.min(1,p.t*6+.2)*(f>.94?1+(f-.94)*9:1)],i*4);b.array[i]=f>.94?(1-f)/.06:1});a.needsUpdate=b.needsUpdate=true}}}
