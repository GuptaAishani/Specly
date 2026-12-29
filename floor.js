// The ground on every front cover: real shadows from the light, and a soft mirror of whatever stands on it.
// Four quick passes: ground, the scene upside down, the ground again as a thin veil with shadows, then the scene. Slow phones skip the mirror.
import * as T from './vendor/three.module.min.js';
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
export function makeFloor(ren,scene,world,key,{base='#4a0d1b',light='#a8464a',shine=.24,reach=19,small=false}={}){
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.autoClear=false;
  key.castShadow=true;key.shadow.mapSize.setScalar(small?1024:2048);Object.assign(key.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:70});key.shadow.bias=-.0008;key.shadow.normalBias=.04;key.shadow.radius=5;key.position.multiplyScalar(2);scene.add(key.target);
  scene.traverse(o=>{if(o.isLight)o.layers.enableAll()});
  // light pools in the middle of the ground and falls off toward the edges
  const pool=(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,light);g.addColorStop(1,light+'00');x.setTransform(w*.40,0,0,h*.27,w/2,h*.76);x.fillStyle=g;x.fillRect(-2,-3,4,6);x.setTransform(1,0,0,1,0,0)},map=canvas(512,256,pool),
  // the veil is thin under the things and solid by the time it reaches the words
  haze=canvas(512,512,(x,w,h)=>{pool(x,w,h);x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,0,0,h),a=v=>`rgba(0,0,0,${v})`,z=v=>(v+50)/62;g.addColorStop(0,a(1-shine*.7));g.addColorStop(z(-1),a(1-shine*1.25));g.addColorStop(z(2),a(1-shine));g.addColorStop(z(small?5.5:8),a(1));g.addColorStop(1,a(1));x.fillStyle=g;x.fillRect(0,0,w,h)});
  const geo=new T.PlaneGeometry(90,62).rotateX(-Math.PI/2).translate(0,0,-19),g=new T.Group(),put=(m,l,y=0)=>{const o=new T.Mesh(geo,m);o.layers.set(l);o.position.y=y;o.receiveShadow=l===2;g.add(o);return o};
  const solid=put(new T.MeshBasicMaterial({map}),1),veil=put(new T.MeshBasicMaterial({map:haze,transparent:true,depthWrite:false}),2),shade=put(new T.ShadowMaterial({color:'#17030a',opacity:.62,depthWrite:false}),2,.004);veil.renderOrder=-3;shade.renderOrder=-2;veil.receiveShadow=false;
  for(const s of[solid])s.receiveShadow=false;const front=new T.Mesh(new T.BoxGeometry(400,40,.1).translate(0,-20,12),new T.MeshBasicMaterial({color:base}));front.layers.enable(2);front.layers.enable(1);front.layers.disable(0);const back=new T.Mesh(new T.PlaneGeometry(400,60).rotateX(-Math.PI/2).translate(0,-.02,-20),new T.MeshBasicMaterial({color:base}));back.layers.set(1);g.add(front,back);scene.add(g);
  const cast=o=>o.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial&&!m.material.transparent)m.castShadow=m.receiveShadow=true});cast(world);
  return globalThis.__floor={g,veil,cast,mirror:true,draw(cam,y=0,on=1){g.visible=on>.01;g.position.y=y;ren.clear();
    if(g.visible){cam.layers.set(1);ren.render(scene,cam);
      if(this.mirror&&on>.4){ren.clearDepth();cam.layers.set(0);world.scale.y=-1;world.position.y=2*y;ren.render(scene,cam);world.scale.y=1;world.position.y=0;ren.clearDepth();veil.visible=true}else veil.visible=false;
      cam.layers.set(2);ren.render(scene,cam)}
    // the shadow picture is made with the scene itself, so the ground uses it one frame later. Nobody can see that
    cam.layers.set(0);ren.shadowMap.needsUpdate=g.visible;ren.render(scene,cam)}}}
// Asphalt that repeats along x: stone specks, tyre marks, a few cracks, wet patches that mirror more, lane paint.
export function makeRoad(shine=.5){
  let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,W=2048,H=512,wet=Array.from({length:7},()=>[r()*W,60+r()*(H-120),70+r()*150,14+r()*30]);
  const paint=alpha=>(x)=>{x.fillStyle='#38262b';x.fillRect(0,0,W,H);for(let i=0;i<26000;i++){const v=r();x.fillStyle=v<.5?`rgba(20,8,12,${.15+r()*.4})`:v<.93?`rgba(150,122,118,${.1+r()*.28})`:`rgba(226,200,180,${.15+r()*.4})`;x.fillRect(r()*W,r()*H,1+r()*2.2,1+r()*2)}
    for(const y of[.20,.37,.64,.81]){const g=x.createLinearGradient(0,y*H-26,0,y*H+26);g.addColorStop(0,'#1a0b1000');g.addColorStop(.5,'#1a0b1066');g.addColorStop(1,'#1a0b1000');x.fillStyle=g;x.fillRect(0,y*H-26,W,52)}
    x.lineWidth=2;for(let i=0;i<9;i++){let a=r()*W,b=r()*H;x.strokeStyle='#140609aa';x.beginPath();x.moveTo(a,b);for(let k=0;k<9;k++){a+=(r()-.3)*46;b+=(r()-.5)*34;x.lineTo(a,b)}x.stroke()}
    x.fillStyle='#e8d9c6';for(const y of[16,H-30])x.fillRect(0,y,W,14);for(let k=0;k<4;k++)x.fillRect(k*W/4+60,H*.5-7,250,14);x.globalCompositeOperation='multiply';for(let i=0;i<2600;i++){x.fillStyle='rgba(56,38,43,.75)';const e=[16,H-30,H*.5-7][i%3];x.fillRect(r()*W,e+r()*14,2+r()*5,2+r()*3)}x.globalCompositeOperation='source-over';
    if(alpha){x.globalCompositeOperation='destination-out';for(const[a,b,w,h]of wet){const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(0,0,0,${shine})`);g.addColorStop(.75,`rgba(0,0,0,${shine*.8})`);g.addColorStop(1,'rgba(0,0,0,0)');for(const d of[-W,0,W]){x.save();x.translate(a+d,b);x.scale(w,h);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}}x.fillStyle=`rgba(0,0,0,.10)`;x.fillRect(0,0,W,H)}};
  const mk=a=>{s=11;for(let i=0;i<28;i++)r();const t=canvas(W,H,paint(a));t.wrapS=T.RepeatWrapping;t.anisotropy=8;t.repeat.x=80/28;return t};
  const geo=new T.PlaneGeometry(80,7).rotateX(-Math.PI/2),a=mk(false),b=mk(true),solid=new T.Mesh(geo,new T.MeshBasicMaterial({map:a})),veil=new T.Mesh(geo,new T.MeshBasicMaterial({map:b,transparent:true,depthWrite:false}));solid.layers.set(1);veil.layers.set(2);veil.renderOrder=-2.5;
  // steel guard rail behind the road. The posts rush past
  const steel=new T.MeshStandardMaterial({color:'#cdbfb4',metalness:.55,roughness:.35}),rail=new T.Group(),bar=(y,h)=>{const m=new T.Mesh(new T.CylinderGeometry(h,h,80,10).rotateZ(Math.PI/2),steel);m.position.y=y;return m},posts=new T.InstancedMesh(new T.BoxGeometry(.13,.95,.1).translate(0,.47,-.08),steel,28),m4=new T.Matrix4();rail.add(bar(.88,.075),bar(.72,.05),bar(.56,.075),posts);
  return{solid,veil,rail,move(d){a.offset.x=b.offset.x=(d/28)%1;for(let i=0;i<28;i++)posts.setMatrixAt(i,m4.makeTranslation(((i*3-d%3+84)%84)-42,0,0));posts.instanceMatrix.needsUpdate=true}}}
// Flame out of the back of the car, with sparks off the floor and a warm light on the road.
export function makeThrust(small){
  const g=new T.Group(),time={value:0},pow={value:0},cone=(L,R,hot)=>{const o=new T.Mesh(new T.CylinderGeometry(1,1,1,28,24,true).rotateZ(Math.PI/2).translate(-.5,0,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:time,k:pow,R:{value:R},L:{value:L},hot:{value:hot}},
    vertexShader:`uniform float t,k,R,L;varying float u,rim;void main(){u=-position.x;float n=sin(u*17.-t*46.)*.10+sin(u*31.-t*71.+position.y*3.)*.06;float w=R*(sqrt(u*3.+.12)*1.15)*pow(max(0.,1.-u),.62)*(1.+n*(.3+u*2.));vec3 p=vec3(-u*L*(.35+.65*k)*(1.+.07*sin(t*53.)),position.yz*w*(.5+.5*k));vec4 e=modelViewMatrix*vec4(p,1.);vec3 N=normalize(normalMatrix*vec3(0.,position.yz));rim=abs(dot(N,normalize(-e.xyz)));gl_Position=projectionMatrix*e;}`,
    fragmentShader:`uniform float t,k,hot;varying float u,rim;void main(){float d=.5+.5*sin(u*30.-1.2);vec3 c=mix(vec3(1.,.93,.74),vec3(.96,.55,.18),smoothstep(0.,.45,u));c=mix(c,vec3(.72,.16,.14),smoothstep(.4,.95,u));c=mix(c,vec3(1.,.98,.9),hot*(.55+.45*d)*(1.-u));float a=k*pow(rim,.8)*(1.-smoothstep(.5,1.,u))*mix(.9,1.,hot);gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    }`}));o.frustumCulled=false;o.renderOrder=5;return o};
  for(const z of[-.2,.2]){const j=new T.Group();j.add(cone(5.2,.40,0),cone(3.0,.20,1));j.position.set(0,0,z);g.add(j)}
  const light=new T.PointLight('#ff9a4a',0,11,1.6);light.position.set(-1.3,.1,0);g.add(light);
  const N=small?46:90,P=Array.from({length:N},()=>({l:0,p:new T.Vector3(),v:new T.Vector3()})),sp=new T.InstancedMesh(new T.BoxGeometry(1,.022,.022),new T.MeshBasicMaterial({color:'#ffcf7a'}),N),Q=new T.Quaternion(),X=new T.Vector3(1,0,0),D=new T.Vector3(),S=new T.Vector3(),m4=new T.Matrix4();sp.frustumCulled=false;let owed=0;
  return{g,sparks:sp,tick(sec,dt,k,from,scale){time.value=sec%100;pow.value=k;g.visible=k>.01;light.intensity=k*(60+18*Math.sin(sec*43));owed+=dt*k*(small?60:130);
    for(const q of P){if(q.l<=0&&owed>1){owed--;q.l=.35+Math.random()*.5;q.p.copy(from);q.p.z+=(Math.random()-.5)*1.1*scale;q.v.set(-(9+Math.random()*13),1.2+Math.random()*4.6,(Math.random()-.5)*4)}
      if(q.l>0){q.l-=dt;q.v.y-=13*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.02){q.p.y=.02;q.v.y*=-.42}}}owed=Math.min(owed,4);
    P.forEach((q,i)=>{const s=Math.max(0,q.l);Q.setFromUnitVectors(X,D.copy(q.v).normalize());sp.setMatrixAt(i,m4.compose(q.p,Q,S.set(s>0?.12+s*.7:.0001,s>0?1:.0001,s>0?1:.0001)))});sp.instanceMatrix.needsUpdate=true}}}
