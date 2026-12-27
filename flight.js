// The opening film. Scroll drives everything: line-up, launch, parts, merge, satellites, solar system.
import * as T from './vendor/three.module.min.js';
import {buildRockets} from './rockets.js';
import {makeSky} from './sky.js';
import {makeGuppy,makeBubbles} from './guppy.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;

export function flight(root){
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const stage=$('.stage'),cv=$('#rockets'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sky,ren;
  try{sky=makeSky($('#sky'),'dawn');ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}catch{root.classList.add('flat');return}
  if(still)root.classList.add('still');
  ren.outputColorSpace=T.SRGBColorSpace;ren.toneMapping=T.NoToneMapping;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.5,1200);

  // soft coloured studio so the paint has something to reflect
  {const s=new T.Scene(),b=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
    s.background=new T.Color('#8a6a62');b('#fff3df',5,-6,3,5,4,10);b('#e08a7c',2,7,1,1,3,12);b('#a8324a',2,2,2,-8,9,8);b('#ffffff',3,0,9,0,9,9);b('#4a0d1b',1,0,-9,0,14,14);
    const p=new T.PMREMGenerator(ren);scene.environment=p.fromScene(s,.03).texture;p.dispose()}
  const key=new T.DirectionalLight('#fff1dc',2.1);key.position.set(-6,7,9);scene.add(key);const rim=new T.DirectionalLight('#e07a6a',1.3);rim.position.set(8,2,-5);scene.add(rim);scene.add(new T.HemisphereLight('#fffaf0','#6b2a35',.6));
  const paint=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,metalness:.08,clearcoat:.55,clearcoatRoughness:.28,side:T.DoubleSide,envMapIntensity:.55});

  let flame;
  const rockets=buildRockets(paint),all=[];
  for(const r of rockets){for(const p of r.parts){scene.add(p.mesh);all.push(p);p.r=r}
    const g=[];for(const[x,z,rad,len]of r.flames){const c=new T.ConeGeometry(rad,len,20,10,true);c.rotateX(Math.PI);c.translate(x,-len/2+.02,z);g.push(c)}
    r.fire=g.map(q=>{const m=new T.Mesh(q,flame);scene.add(m);return m})}


  const gup=makeGuppy(paint),bub=makeBubbles(innerWidth<700?44:80);scene.add(gup.g,bub.mesh);

  // ground
  const ground=new T.Mesh(new T.BoxGeometry(400,40,60),new T.MeshBasicMaterial({color:'#4a0d1b'}));ground.position.set(0,-20,-20);scene.add(ground);
  const pads=new T.InstancedMesh(new T.BoxGeometry(1,.16,1),new T.MeshBasicMaterial({color:'#7a1a31'}),rockets.length),M=new T.Matrix4(),Q=new T.Quaternion(),A=new T.Vector3(),B=new T.Vector3();
  rockets.forEach((r,i)=>pads.setMatrixAt(i,M.compose(A.set(r.x,-.09,0),Q,B.set(r.key==='electron'?.5:1.25,1,1.6))));scene.add(pads);

  // smoke, as solid puffs of ink
  const NS=innerWidth<700?150:260,smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,3),new T.MeshStandardMaterial({roughness:.95,envMapIntensity:.7}),NS),pf=[];
  {const cs=['#fffaf0','#f6e6cf','#ebcdb0','#e3aa9b','#c97672'].map(c=>new T.Color(c));for(let i=0;i<NS;i++){const r=rockets[i%rockets.length],a=Math.random()*6.28,d=Math.random();pf.push({x:r.x+(Math.random()-.5)*.8,vx:Math.cos(a)*d*2.6,z:Math.sin(a)*1.4,vz:Math.sin(a)*d*2,s:.35+Math.random()*1.15*(r.h>60?1.15:.6),up:Math.random()*2.1,d:Math.random()*.35});smoke.setColorAt(i,cs[i%5])}smoke.frustumCulled=false;scene.add(smoke)}

  // planets share one inky shader
  const noise=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const VS='varying vec3 o,N,E;varying vec2 v;void main(){o=position;v=uv;N=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);E=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
  const time={value:0},sunDir={value:new T.Vector3(-.75,.45,.6).normalize()};
  const ink=(cols,o={})=>new T.ShaderMaterial({uniforms:{t:time,L:sunDir,c:{value:cols.map(x=>new T.Color().setStyle(x,T.LinearSRGBColorSpace))},st:{value:o.stripe||0},fr:{value:o.freq||2.2},glow:{value:o.glow||0}},vertexShader:VS,
    fragmentShader:`precision highp float;varying vec3 o,N,E;uniform vec3 c[4],L;uniform float t,st,fr,glow;${noise}
    void main(){vec3 p=normalize(o);float a=n(p*fr+t*.03*(st+glow))*.65+n(p*fr*2.3)*.35;float f=mix(a*1.5-.25,p.y*1.6+.5+(a-.5)*.45,st);f=mix(f,fract(f*1.6),st)*3.99;vec3 k=c[0];float w=fwidth(f);k=mix(k,c[1],smoothstep(1.-w,1.+w,f));k=mix(k,c[2],smoothstep(2.-w,2.+w,f));k=mix(k,c[3],smoothstep(3.-w,3.+w,f));
    float d=dot(N,L);k*=mix(1.,.42+.58*smoothstep(-.12,.02,d)+.08*smoothstep(.45,.47,d),1.-glow);float e=1.-max(dot(N,E),0.);k+=vec3(1.,.72,.6)*pow(e,3.5)*.35*(1.-glow);gl_FragColor=vec4(k,1.);}`});
  const map=new T.TextureLoader().load(root.dataset.earth||'./earth.png',()=>dirty=true);map.wrapS=T.RepeatWrapping;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const earth=new T.Mesh(new T.SphereGeometry(3,72,48),new T.ShaderMaterial({uniforms:{t:time,L:sunDir,map:{value:map}},vertexShader:VS,fragmentShader:`precision highp float;varying vec3 o,N,E;varying vec2 v;uniform sampler2D map;uniform vec3 L;uniform float t;${noise}
    void main(){float s=texture2D(map,v).r*255.-128.;vec3 p=normalize(o);float a=(n(p*9.)-.5)*5.+(n(p*22.)-.5)*2.;float w=.9;vec3 k=mix(vec3(.36,.06,.14),vec3(.48,.09,.18),smoothstep(-26.-w,-26.+w,s+a));k=mix(k,vec3(.62,.19,.25),smoothstep(-11.-w,-11.+w,s+a*.6));k=mix(k,vec3(.80,.40,.38),smoothstep(-3.6-w,-3.6+w,s+a*.25));
    k=mix(k,vec3(.99,.95,.87),smoothstep(-w,w,s));k=mix(k,vec3(.94,.85,.70),smoothstep(5.-w,5.+w,s+a));k=mix(k,vec3(.86,.70,.49),smoothstep(17.-w,17.+w,s+a*1.4));float ice=smoothstep(.93,.95,abs(p.y)+a*.004);k=mix(k,vec3(1.,.98,.94),ice);
    float d=dot(N,L);k*=.42+.58*smoothstep(-.14,.0,d);float e=1.-max(dot(N,E),0.);k=mix(k,vec3(.98,.80,.70),pow(e,3.)*.75);gl_FragColor=vec4(k,1.);}`}));
  earth.rotation.set(.25,-.35,0);scene.add(earth);

  // satellites: real heights and tilts, one instanced mesh, moved on the graphics card
  const fleets=[['starlink',1100,550,53,72,'#fffaf0'],['oneweb',650,1200,87.9,12,'#e3b265'],['leo',390,630,51.9,34,'#f0927c'],['planet',150,475,97.4,2,'#c9cf9a'],['iridium',75,780,86.4,6,'#f3c3b8'],['gps',31,20200,55,6,'#e9d3ae']];
  let sats;{const tot=fleets.reduce((s,f)=>s+f[1],0),g=new T.InstancedBufferGeometry(),P=[],Nn=[];for(const[w,h,d,x]of[[.34,.5,.34,0],[.8,.36,.04,-.66],[.8,.36,.04,.66]]){const b=new T.BoxGeometry(w,h,d).toNonIndexed().translate(x,0,0);P.push(...b.attributes.position.array);Nn.push(...b.attributes.normal.array)}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));const orb=new Float32Array(tot*4),inf=new Float32Array(tot*4),col=new Float32Array(tot*3);let k=0;
    fleets.forEach(([,n,alt,inc,pl,c],fi)=>{const C=new T.Color().setStyle(c,T.LinearSRGBColorSpace),r=3*(1+alt/6371);for(let i=0;i<n;i++,k++){const q=i%pl,per=Math.ceil(n/pl);orb.set([q/pl*(inc>80&&inc<90?Math.PI:Math.PI*2),inc*Math.PI/180,(Math.floor(i/pl)+q*.37)/per*Math.PI*2,r],k*4);inf.set([fi,Math.pow(3/r,1.5)*.16,Math.random(),fi===0?.05:fi===5?.17:fi<3?.068:.085],k*4);col.set([C.r,C.g,C.b],k*3)}});
    g.setAttribute('orb',new T.InstancedBufferAttribute(orb,4));g.setAttribute('inf',new T.InstancedBufferAttribute(inf,4));g.setAttribute('col',new T.InstancedBufferAttribute(col,3));g.instanceCount=tot;
    sats=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:time,L:sunDir,grow:{value:0},pick:{value:-1},pk:{value:0}},vertexShader:`attribute vec4 orb,inf;attribute vec3 col;uniform float t,grow,pick,pk;varying vec3 k,N;
      void main(){float a=orb.z+t*inf.y*2.;float g=clamp(grow*1.6-inf.z*.6,0.,1.);g=1.-pow(1.-g,3.);a+=(1.-g)*4.;vec3 r=vec3(cos(a),0.,sin(a)),f=vec3(-sin(a),0.,cos(a)),u=vec3(0,1,0);float ci=cos(orb.y),si=sin(orb.y),cr=cos(orb.x),sr=sin(orb.x);mat3 X=mat3(1,0,0,0,ci,si,0,-si,ci),Y=mat3(cr,0,-sr,0,1,0,sr,0,cr),Z=Y*X;mat3 F=Z*mat3(u,r,f);float me=1.-step(.5,abs(pick-inf.x));float s=inf.w*mix(1.,mix(.35,1.7,me),pk)*g;vec3 c=Z*r*mix(2.2,orb.w,g);k=mix(col,mix(vec3(.55,.24,.28),col,me),pk);N=F*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(c+F*position*s,1.);}`,
      fragmentShader:`varying vec3 k,N;uniform vec3 L;void main(){gl_FragColor=vec4(k*(.62+.42*step(0.,dot(normalize(N),L))),1.);}`}));sats.frustumCulled=false;sats.rotation.x=.25;scene.add(sats)}

  // solar system: Earth stays where it is, the rest is built around it
  const F=5.45,sol=new T.Group(),bodies={},defs=[['sun',0,5.2,0,['#fbeccd','#f0cf98','#dfa56a','#c97a52'],{glow:1,freq:2.6}],['mercury',7.6,.3,24,['#d9c2b0','#b99a8c','#96786f','#6f5660']],['venus',9.6,.52,-15,['#f3e0bd','#e2bf8c','#cf9b66','#b87a50'],{stripe:.6}],['earth',12,.55,0],['mars',14.2,.4,16,['#d9826a','#bd5648','#9a3539','#77222d']],['jupiter',18.2,1.65,9,['#f6e6cf','#dca888','#b5624f','#fdf6ea'],{stripe:1,freq:2.8}],['saturn',23,1.25,-7,['#f7e8c9','#e6c794','#cfa066','#f1dcb3'],{stripe:1,freq:1.6}],['uranus',27,.85,innerWidth<innerHeight*.95?-6:12,['#e9e8cf','#cfd0ab','#b0b288','#dcdcbc'],{stripe:.9,freq:1.2}],['neptune',30.2,.82,-10,['#d3a3a8','#b4717b','#8f4553','#c58d94'],{stripe:.9,freq:2}]];
  for(const[id,d,r,a,c,o]of defs){const an=a*Math.PI/180,pos=new T.Vector3(Math.cos(an)*d,0,Math.sin(an)*d);bodies[id]={pos,r};if(id!=='earth'){const m=new T.Mesh(new T.SphereGeometry(r,48,32),ink(c,o));m.position.copy(pos);m.rotation.z=.2;sol.add(m);bodies[id].mesh=m}
    if(d){const L=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:200},(_,i)=>new T.Vector3(Math.cos(i/200*6.2832)*d,0,Math.sin(i/200*6.2832)*d))),new T.LineBasicMaterial({color:'#d9a79a',transparent:true,opacity:.4}));sol.add(L)}}
  {const g=new T.RingGeometry(1.6,2.75,80,1),m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec3 o;void main(){o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 o;void main(){float r=length(o.xy);if(r>2.2&&r<2.3)discard;gl_FragColor=vec4(mix(vec3(.93,.80,.58),vec3(.80,.50,.44),step(.5,fract(r*4.3))),1.);}'}));m.position.copy(bodies.saturn.pos);m.rotation.set(-1.15,.25,0);sol.add(m)}
  const solar=new T.Group();sol.position.copy(bodies.earth.pos).negate();solar.add(sol);solar.scale.setScalar(F);scene.add(solar);

  flame=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:time,p:{value:0}},vertexShader:'varying vec2 v;uniform float t,p;void main(){v=uv;vec3 q=position;float d=uv.y;q.xz*=1.+.12*sin(q.y*9.+t*40.)*(1.-d);q.y*=p*(1.+.07*sin(t*31.));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
    fragmentShader:'varying vec2 v;uniform float t,p;void main(){float d=1.-v.y;vec3 k=mix(vec3(1.,.99,.93),vec3(.97,.83,.56),smoothstep(.1,.16,d));k=mix(k,vec3(.88,.52,.32),smoothstep(.4,.46,d));k=mix(k,vec3(.62,.13,.22),smoothstep(.72,.78,d));gl_FragColor=vec4(k,min(1.,p*3.));}'});
  rockets.forEach(r=>r.fire.forEach(m=>m.material=flame));

  // words that follow things in the scene
  let order=0;const names=$$('[data-rocket]').map(e=>({e,r:rockets.find(r=>r.key===e.dataset.rocket),i:order++})),tags=$$('[data-part]').map(e=>({e,p:all.find(p=>p.tag===e.dataset.part)})),worlds=$$('[data-world]').map(e=>({e,b:bodies[e.dataset.world]}));
  const caps=$$('[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out}));
  const IN=4.4,titleEl=$('.title'),letters=[];let it=0,lastSec=0,swim=0,nextB=1,settled=false;
  let q=0,W=1,H=1,tall=false,p=0,to=0,dirty=true,seen=true,mx=0,my=0,sx=0,sy=0,pick=-1,pk=0;
  const hand=$('.fleet');hand?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,off=pick===i;pick=off?-1:i;if(!off)sats.material.uniforms.pick.value=i;hand.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b&&!off))});
  const size=()=>{W=stage.clientWidth;H=stage.clientHeight;tall=W/H<.95;ren.setPixelRatio(q?(q===1?1.1:.8):Math.min(devicePixelRatio||1,tall?1.75:1.6));ren.setSize(W,H,false);cam.aspect=W/H;sky.size();dirty=true;read()};
  const read=()=>{const b=root.getBoundingClientRect();to=still?0:cl(-b.top/(b.height-H))};
  addEventListener('scroll',read,{passive:true});addEventListener('resize',size);addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
  new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(stage);

  const TOP=60,C=new T.Vector3(0,TOP+4,0),MO=new T.Vector3(),tan=Math.tan(13*Math.PI/180),fit=(h,w)=>Math.max(h/2/tan,w/2/tan/cam.aspect);
  const v=new T.Vector3(),scr=(x,y,z)=>{v.set(x,y,z).project(cam);return[(v.x*.5+.5)*W,(.5-v.y*.5)*H,v.z<1]};
  const solTilt=new T.Vector3();
  function frame(now){
    const sec=now/1000;time.value=sec%4000;
    const L=ss(.075,.27,p),lift=L*L,ex=ss(.25,.34,p),mg=ss(.605,.70,p),er=ss(.70,.76,p),so=ss(.86,.96,p),igni=ss(.045,.10,p);
    // the guppy: swims past the line-up, swallows the parts, blows Earth like a bubble, orbits it, then leads the way out
    // opening: it swims in with a full belly and throws up thirteen rockets and the title
    const dt=Math.min(.05,Math.max(0,sec-lastSec));lastSec=sec;if(it<IN)it+=dt*(p>.015?7:1);const intro=it<IN;
    {const g=gup.g,big=tall?1.15:1.75,gu=ss(.585,.645,p),full=ss(.665,.70,p),go=ss(.755,.80,p);let gx,gy,gz=0,sc,rz=Math.sin(sec*1.7)*.05,ryy=0,op=0,sq=1;
      const w=tall?22:44,hx=(sec*1.5+(tall?5:13))%w-w/2;
      if(p<.58){gx=hx;gy=(tall?13.4:6.9)+Math.sin(sec*1.3)*.25;gz=-1.6;sc=tall?.36:.46;
        // chases the launch, then circles the rocket while it comes apart
        const ch=ss(.06,.15,p),ci=ss(.265,.34,p),bye=ss(.55,.58,p);gx=mix(gx,tall?-3.1:-8.6,ch);gy=mix(gy,lift*TOP+(tall?9:6.2)+Math.sin(sec*2.1)*.35,ch);gz=mix(gz,1.5,ch);sc=mix(sc,tall?.55:.8,ch);rz=mix(rz,.95+Math.sin(sec*2.3)*.12,ch);
        if(ci>0){const A0=sec*.55,R0=tall?1.75:3.1,ts=rockets[6].tall/2,wk=ss(.325,.585,p);gx=mix(gx,Math.cos(A0)*R0,ci);gz=mix(gz,Math.sin(A0)*R0,ci);gy=mix(gy,TOP+4+mix(ts-2.2,-ts+2.4,wk)+Math.sin(sec*.9)*1.3,ci);sc=mix(sc,tall?.26:.42,ci);rz=mix(rz,Math.cos(sec*.9)*.22,ci);let h=-A0-Math.PI/2;h=((h%6.2832)+9.4248)%6.2832-3.1416;ryy=h*ci}
        if(bye>0){gx=mix(gx,tall?-14:-24,bye);gy=mix(gy,TOP+4,bye);sc=mix(sc,big,bye);ryy*=1-bye;gz*=1-bye}
        if(intro){const back=ss(IN-1.5,IN,it),inn=ss(0,1.15,it),gag=ss(1.1,1.5,it)*(1-ss(1.55,1.7,it)),blow=ss(1.5,1.62,it)*(1-ss(2.75,3.0,it)),B=tall?1.55:2.25;
          const ix=mix(tall?-13:-27,0,inn)-blow*.5,iy=(tall?8.2:6.2)+Math.sin(it*5)*.35*(1-blow),iz=5,is=B*(1+.16*gag);gx=mix(ix,gx,back);gy=mix(iy,gy,back);gz=mix(iz,gz,back);sc=mix(is,sc,back);ryy=mix(-.95*ss(.5,1.2,it),0,back);rz=(gag*Math.sin(it*46)*.09+blow*(.10+Math.sin(it*38)*.05))*(1-back);op=blow*.95+.10*gag;sq=1+gag*.2-blow*.06}}
      else{gx=mix(tall?-14:-24,tall?-2.3:-5.4,gu);gy=TOP+4+Math.sin(sec*1.4)*.18;sc=big*(1+.22*full+.05*Math.sin(p*900)*(mg>0&&mg<1?1:0));op=ss(.60,.63,p)*(1-ss(.688,.70,p))+.5*ss(.70,.712,p)*(1-ss(.745,.76,p));
        if(go>0){const a=sec*.4,ox=C.x+Math.cos(a)*4.5,oy=C.y+Math.cos(a)*1.1,oz=Math.sin(a)*4.5;gx=mix(gx,ox,go);gy=mix(gy,oy,go);gz=mix(0,oz,go);sc=mix(sc,.3,go);ryy=go*(-a-Math.PI/2);
          if(so>0){const F0=5.45;gx=mix(gx,tall?-19:C.x+5.2*F0,so);gy=mix(gy,C.y+(tall?-3.4*F0:3.6*F0),so);gz=mix(gz,tall?6:0,so);sc=mix(sc,tall?4.6:5.6,so);ryy=mix(((ryy%6.2832)+9.4248)%6.2832-3.1416,-.25,so)}}
        if(go<=0)ryy=-.28*gu}
      swim+=dt*(intro&&it<1.2||p>.06&&p<.3?1.5:.85);gup.tick(swim,intro&&it>1.1&&it<2.9?.35:1);
      g.position.set(gx,gy,gz);g.scale.set(sc,sc*sq,sc*sq);g.rotation.set(0,ryy,rz);gup.open(op);MO.set(gx+Math.cos(ryy)*sc*1.35,gy+Math.sin(rz)*sc*1.2,gz-Math.sin(ryy)*sc*1.35);
      if(p>.58&&go<=0)MO.set(gx+sc*1.35,gy,0);
      nextB-=dt;if(nextB<0&&!(mg>0&&mg<1)){const burst=intro&&it>1.5&&it<2.9;nextB=burst?.03:.16+Math.random()*.22;const f=burst?7:1.4,dx=Math.cos(ryy),dz=-Math.sin(ryy);bub.emit(MO.x+dx*sc*.4,MO.y,MO.z+dz*sc*.4,sc*(burst?.30:.26),dx*sc*f+(burst?(Math.random()-.5)*14:0),burst?(Math.random()-.3)*9:0,dz*sc*f)}
      bub.tick(dt)}
    // rockets
    const mid=TOP+4,push=ss(.30,.35,p)*(1-ss(.585,.62,p)),half=tan*fit(10.5,9)*cam.aspect;let show=mg<1;
    for(const r of rockets){const lag=(Math.abs(r.x)+(r.key==='starship'?.8:0))*.38*(1-ex)*ss(.08,.15,p),y0=lift*TOP-lag*Math.min(1,lift*7),spread=(tall?.66:cl(cam.aspect/1.62,1,1.42))+ex*(tall?1.84:.75),X=r.x*spread+Math.sign(r.x)*push*(tall?4:Math.max(4,half+2.8-(r.x<0?4.8:4.1))),ry=ex*sec*.12+ex*r.x+(p>.2?0:0);const co=Math.cos(ry),si=Math.sin(ry);
      const shake=igni*(1-ex)*.012;
      for(const q of r.parts){const e=cl(ex*1.35-q.seed*.35);const ey=e*e*(3-2*e);let hx=mix(q.home.x,q.ex[0],ey),hz=mix(q.home.z,q.ex[2],ey),hy=mix(q.home.y+y0,q.ex[1]-r.tall/2+mid,ey);
        let x=X+hx*co+hz*si+Math.sin(sec*50+r.x)*shake,z=-hx*si+hz*co,y=hy+Math.cos(sec*43+r.x)*shake,s=1,rot=ry+ey*q.i*.5*Math.sin(sec*.2);
        if(mg>0){const t=cl(mg*1.5-q.seed*.5),k=t*t*(3-2*t),dx=x-MO.x,dy=y-MO.y,a=k*k*7,m=1-Math.pow(k,1.6),bul=1+Math.sin(k*Math.PI)*.35;x=MO.x+(dx*Math.cos(a)-dy*Math.sin(a))*m*bul;y=MO.y+(dx*Math.sin(a)+dy*Math.cos(a))*m*bul;z=z*m+Math.sin(k*Math.PI)*4*(q.seed-.4);s=1-k*.86;if(t>=1)s=.0001;q.mesh.rotation.z=k*(q.seed-.5)*14;q.mesh.rotation.x=k*q.seed*9}else q.mesh.rotation.x=q.mesh.rotation.z=0;
        if(intro){const t=cl((it-1.52-Math.abs(r.x)*.05-q.seed*.28)/.8);if(t<1){const k=1-Math.pow(1-t,2.6),u=1-k,arc=Math.sin(k*Math.PI);x=mix(MO.x,x,k);y=mix(MO.y,y,k)+arc*(3+q.seed*4);z=mix(MO.z,z,k)+arc*(2+q.seed*3);s=t<=0?.0001:mix(.12,1,k)*(1+.14*Math.sin(k*Math.PI));q.mesh.rotation.z=u*(q.seed-.5)*16;q.mesh.rotation.x=u*q.seed*12;rot+=u*8}}
        q.mesh.visible=show;q.mesh.position.set(x,y,z);q.mesh.rotation.y=rot;q.mesh.scale.setScalar(s)}
      for(const f of r.fire){f.visible=igni>0&&ex<.4;f.position.set(X,y0+.02-(r.key==='shuttle'?-.1:0),0)}r.X=X;r.y0=y0}
    flame.uniforms.p.value=Math.max(.001,igni*(1-ss(.25,.29,p)));
    // smoke
    const sm=ss(.05,.24,p);smoke.visible=sm>0&&p<.3;if(smoke.visible){for(let i=0;i<NS;i++){const q=pf[i],k=cl(sm*1.5-q.d);M.compose(A.set(q.x+q.vx*k*1.5,q.s*k*.5+q.up*k*k,.4+q.z+q.vz*k),Q,B.setScalar(Math.max(.0001,q.s*Math.pow(k,.6)*1.25*(1-ss(.9,1.4,k)*.3))));smoke.setMatrixAt(i,M)}smoke.instanceMatrix.needsUpdate=true}
    ground.visible=pads.visible=p<.3;pads.scale.x=tall?.66:cl(cam.aspect/1.62,1,1.42);smoke.scale.x=tall?.8:pads.scale.x;
    // Earth and fleet
    earth.visible=er>0;const pop=er*(1+.12*Math.sin(er*Math.PI));earth.position.set(mix(MO.x,C.x,Math.min(1,er*1.15)),C.y,0);if(er>=1||p>.755)earth.position.copy(C);earth.scale.setScalar(Math.max(.001,pop));earth.rotation.y=-.5+(p-.8)*4+Math.sin(sec*.06)*.35;sats.visible=er>.2&&so<.75;sats.position.copy(C);sats.material.uniforms.grow.value=ss(.745,.80,p);pk+=((pick>=0?1:0)-pk)*.12;sats.material.uniforms.pk.value=pk;
    solar.visible=so>0;solar.position.copy(C);if(so>0){solar.rotation.z=tall?-Math.PI/2:0;solar.rotation.x=0;const s=F*mix(.6,1,so);solar.scale.setScalar(s);for(const k in bodies)if(bodies[k].mesh)bodies[k].mesh.rotation.y=sec*(k==='sun'?.03:.12)}
    // camera
    sx+=(mx-sx)*.06;sy+=(my-sy)*.06;
    const hero=[0,tall?6.1:5.3,tall?fit(27,12.2):fit(17.6,26.4)],climb=[0,lift*TOP+(tall?7.2:4.6),tall?fit(25,11):fit(17,24)];
    const tallS=rockets[6].tall/2,walk=ss(.325,.585,p),partsK=[tall?1.05:0,mid+mix(tallS-2.2,-tallS+2.4,walk),tall?fit(10.5,5.2):fit(10.5,9)];
    const whole=[0,mid,tall?fit(26,13):fit(22,26)],orbit=[tall?0:-2.95,C.y+(tall?-2.1:0),tall?fit(12,8.4):fit(8.6,11)];
    let a=ss(.06,.2,p),x=mix(hero[0],climb[0],a),y=mix(hero[1],climb[1],a),d=mix(hero[2],climb[2],a);
    for(const[k,g]of[[partsK,ss(.265,.345,p)],[whole,ss(.585,.64,p)],[orbit,ss(.70,.775,p)]]){x=mix(x,k[0],g);y=mix(y,k[1],g);d=Math.exp(mix(Math.log(d),Math.log(k[2]),g))}
    let el=0;if(so>0){const c=(tall?14.8:14.4)-12,sD=(tall?fit(33,13):fit(16,35.5))*F;d=Math.exp(mix(Math.log(d),Math.log(sD),so));const off=c*F*so;x=mix(x,tall?0:c*F,so);y=mix(y,C.y+(tall?-c*F:-.4*F),so);el=so*.42}
    const px=sx*d*.05*(1-so*.5),py=-sy*d*.03;
    if(tall&&so>0){cam.position.set(x+Math.sin(el)*d+px,y,Math.cos(el)*d);cam.lookAt(x,y,0)}else{cam.position.set(x+px,Math.max(y+py+Math.sin(el)*d+(p<.05?.15:0),.4),Math.cos(el)*d);cam.lookAt(x,y,0)}
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    // sky
    const K=[[0,'dawn'],[.1,'dawn'],[.24,'climb'],[.31,'parts'],[.57,'parts'],[.625,'climb'],[.69,'merge'],[.77,'orbit'],[.86,'orbit'],[.95,'deep'],[1.01,'deep']];let i=0;while(i<K.length-2&&p>=K[i+1][0])i++;sky.mix(K[i][1],K[i+1][1],ss(K[i][0],K[i+1][0],p));
    sky.draw({t:sec,sun:1-ss(.09,.2,p),sunY:mix(tall?.40:.44,-.5,ss(.07,.2,p)),stars:ss(.7,.8,p),lift:p*5,mx:sx,my:sy});
    ren.render(scene,cam);
    // words
    const said=intro?ss(2.7,3.4,it):1;if(intro||!settled){settled=!intro;const cx=W/2;letters.forEach((l,i)=>{const t=intro?cl((it-1.6-i*.055)/.65):1,k=1-Math.pow(1-t,3),u=1-k;l.e.style.transform=t>=1?'':`translate(${(u*(cx-l.x)).toFixed(1)}px,${(u*(H*.55-l.y)-Math.sin(k*Math.PI)*H*.08).toFixed(1)}px) rotate(${(u*(i%2?-260:220)).toFixed(0)}deg) scale(${(t<=0?0:k*(1+.35*Math.sin(k*Math.PI))).toFixed(3)})`})}
    root.style.setProperty('--p',p.toFixed(4));root.classList.toggle('dark',(p>.17&&p<.285)||p>.635);root.classList.toggle('far',p>.9);
    for(const c of caps){const o=ss(c.a,c.a+.022,p)*(1-ss(c.b-.022,c.b,p));const f=c.a<=0?(1-ss(c.b-.03,c.b,p))*(c.e===titleEl?1:said):o;c.e.style.opacity=f;c.e.style.visibility=f<.01?'hidden':'visible';c.e.style.setProperty('--o',f)}
    const nm=(1-ss(.05,.085,p))*said;for(const n of names){const[X,Y]=scr(n.r.X,tall?(n.i%2?-1.05:-.4):-.42,0);n.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translateX(-50%)`;n.e.style.opacity=nm;n.e.style.visibility=nm<.01||X<(tall?26:30)||X>W-30?'hidden':'visible'}
    const tg=ss(.335,.36,p)*(1-ss(.585,.605,p));for(const g of tags){const m=g.p.mesh.position,[X,Y]=scr(m.x+(tall?.45:.62),m.y,m.z),o=tg*(1-ss(H*.27,H*.4,Math.abs(Y-H*(tall?.42:.52))));g.X=Math.min(X,W-(tall?218:0));g.Y=Y;g.o=o}{const L=tags.filter(g=>g.o>.02).sort((a,b)=>a.Y-b.Y),gap=62;for(const g of L)g.y=g.Y;for(let n=0;n<6;n++)for(let i=1;i<L.length;i++){const d=gap-(L[i].y-L[i-1].y);if(d>0){L[i-1].y-=d/2;L[i].y+=d/2}}for(const g of tags){const v=g.o>.02;g.e.style.visibility=v?'visible':'hidden';if(!v)continue;const lw=tall?26:66,dy=g.Y-g.y;g.e.style.transform=`translate(${g.X.toFixed(1)}px,${g.y.toFixed(1)}px)`;g.e.style.opacity=g.o;g.e.style.setProperty('--ang',(-Math.atan2(dy,lw)*57.296).toFixed(1)+'deg');g.e.style.setProperty('--len',(Math.hypot(lw,dy)/lw).toFixed(3))}}
    const wo=ss(.94,.97,p);for(const w of worlds){const s=solar.scale.x;v.copy(w.b.pos).sub(bodies.earth.pos);if(tall)v.set(v.z?0+v.y:v.y,-v.x,v.z);const bx=C.x+(tall?0:v.x*s),by=C.y+(tall?v.y*s:0),bz=v.z*s,rr=w.b.r*s;const q=tall?scr(bx+rr+(w.e.dataset.world==='saturn'?.75*s:0),by,bz):scr(bx,by-rr*1.15-(w.e.dataset.world==='saturn'?.95*s:0),bz);w.e.style.transform=tall?`translate(${(q[0]+12).toFixed(1)}px,${q[1].toFixed(1)}px) translateY(-50%)`:`translate(${q[0].toFixed(1)}px,${(q[1]+8).toFixed(1)}px) translateX(-50%)`;w.e.style.opacity=wo;w.e.style.visibility=wo<.02?'hidden':'visible'}
  }
  // the title is thrown out letter by letter, so each one needs its resting place
  const measure=()=>{const b=stage.getBoundingClientRect();for(const l of letters){const t=l.e.style.transform;l.e.style.transform='';const q=l.e.getBoundingClientRect();l.x=q.left-b.left+q.width/2;l.y=q.top-b.top+q.height/2;l.e.style.transform=t}};
  titleEl.setAttribute('aria-label',titleEl.textContent.trim());for(const sp of titleEl.querySelectorAll('span')){const w=sp.textContent;sp.textContent='';sp.setAttribute('aria-hidden','true');for(const ch of w){const e=document.createElement('i');e.textContent=ch===' '?'\u00a0':ch;if(ch===' ')e.style.width='.3em';sp.append(e);letters.push({e,x:0,y:0})}}
  size();p=to;if(still||p>.04)it=IN;measure();document.fonts?.ready.then(measure);lastSec=performance.now()/1000;frame(performance.now());
  let prev=0,slow=0;const loop=now=>{/* drop detail once or twice if this device is struggling */const dt=now-prev;prev=now;if(seen&&dt<400){slow=slow*.96+dt*.04;if(slow>30&&q<2){q++;slow=0;ren.setPixelRatio(q===1?1.1:.8);ren.setSize(W,H,false)}}const mv=Math.abs(to-p)>.00002;if(seen){p=mv?p+(to-p)*.11:to;if(!still||dirty){frame(now);dirty=false}}requestAnimationFrame(loop)};requestAnimationFrame(loop);
  globalThis.__flight={set:(x,i)=>{it=i??IN;p=to=x;lastSec=performance.now()/1000;frame(performance.now())}};
}
