// The internship gate. Not a paid member: the guppy locks up and throws away the key.
// Paid member: it swims in with the key and opens up. Resolves true when the page may load.
import * as T from './vendor/three.module.min.js';
import {makeGuppy,makeBubbles} from './guppy.js';
import {account,INTERNSHIP_STATUS} from './access.js';
const cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,PI=Math.PI;
const back=x=>{x=cl(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};

function scene(el){
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');el.prepend(cv);const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,200);
  {const e=new T.Scene();e.background=new T.Color('#a97f78');const p=(c,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};p('#fff3df',5,-5,4,6,5,8);p('#ff9f8a',2,7,1,2,3,9);p('#fff',2.4,0,9,1,9,7);p('#3a0a17',1,0,-9,0,14,14);const g=new T.PMREMGenerator(r);s.environment=g.fromScene(e,.03).texture;g.dispose()}
  const k=new T.DirectionalLight('#fff1dc',2);k.position.set(-5,8,10);s.add(k);
  const gold=new T.MeshPhysicalMaterial({color:'#d9a441',metalness:.95,roughness:.24}),steel=new T.MeshPhysicalMaterial({color:'#cfc6c0',metalness:1,roughness:.22}),wine=new T.MeshPhysicalMaterial({color:'#7a1a31',roughness:.35,clearcoat:.8}),ink=new T.MeshStandardMaterial({color:'#23070f',roughness:.8}),mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o};
  // padlock
  const lock=new T.Group(),sh=new T.Shape();{const w=1.55,h=1.3,q=.42;sh.moveTo(-w+q,-h);sh.lineTo(w-q,-h);sh.quadraticCurveTo(w,-h,w,-h+q);sh.lineTo(w,h-q);sh.quadraticCurveTo(w,h,w-q,h);sh.lineTo(-w+q,h);sh.quadraticCurveTo(-w,h,-w,h-q);sh.lineTo(-w,-h+q);sh.quadraticCurveTo(-w,-h,-w+q,-h)}
  lock.add(mesh(new T.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:5}),gold,0,0,-.45));const plate=mesh(new T.CylinderGeometry(.72,.72,.1,40),wine,0,-.05,.6);plate.rotation.x=PI/2;lock.add(plate,mesh(new T.CylinderGeometry(.17,.17,.1,24).rotateX(PI/2),ink,0,.1,.65),mesh(new T.BoxGeometry(.15,.5,.1),ink,0,-.18,.65));
  const hook=new T.Group();hook.add(mesh(new T.TorusGeometry(.98,.2,18,40,PI),steel,0,1.15,0),mesh(new T.CylinderGeometry(.2,.2,1.5,20),steel,-.98,.42,0),mesh(new T.CylinderGeometry(.2,.2,.7,20),steel,.98,.82,0));hook.position.y=1;lock.add(hook);
  // key, tip pointing +x
  const key=new T.Group();key.add(mesh(new T.TorusGeometry(.4,.13,14,30),steel,-.75,0,0),mesh(new T.CylinderGeometry(.1,.1,1.5,16).rotateZ(PI/2),steel,.35,0,0),mesh(new T.BoxGeometry(.16,.36,.1),steel,.72,-.2,0),mesh(new T.BoxGeometry(.16,.26,.1),steel,1,-.16,0));
  // chains from the corners to the lock
  const link=new T.TorusGeometry(.3,.085,10,20).scale(1.45,1,1),N=22,chain=new T.InstancedMesh(link,steel,N*4),L=[];for(let c=0;c<4;c++)for(let i=0;i<N;i++)L.push({c,i,r:Math.random()});s.add(chain);
  const g=makeGuppy(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.38,clearcoat:.7,side:T.DoubleSide})),bub=makeBubbles(40);s.add(lock,key,g.g,bub.mesh);
  let W=1,H=1,tall=false;const size=()=>{W=el.clientWidth;H=el.clientHeight;tall=W/H<.95;r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));r.setSize(W,H,false);cam.aspect=W/H;const h=tall?17:13;cam.position.set(0,0,h/2/Math.tan(15*PI/180));cam.updateProjectionMatrix()};size();addEventListener('resize',size);
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),A=new T.Vector3(),B=new T.Vector3(1,1,1);let nb=0,last=0;
  const S={lockY:tall?3.2:2.2,draw(t,open){const dt=Math.min(.05,Math.max(0,t-last));last=t;const LY=tall?3.3:2.3,hw=(tall?17:13)/2*cam.aspect;
    // fish path
    const inn=ss(0,1.15,t),ready=ss(1.15,1.55,t),turn=ss(1.65,2.05,t),away=ss(2.25,2.8,t);let fx=mix(-hw-4,-4.7,inn)+ready*.75-away*1.5,fy=LY-.15+Math.sin(t*2.2)*.1,fz=.9,ry=-.1,rz=0,op=.22;const sc=tall?.62:.85;if(tall)fx=mix(-hw-3,-3.35,inn)+ready*.45-away*.6;
    let kx,ky,kz,kr=turn*PI/2,krz=0,kry=0,ks=sc*.95,held=true;
    const snap=back((t-1.98)/.2),face=ss(2.35,2.9,t);
    if(!open){hook.position.y=mix(1.62,1,snap);hook.rotation.y=mix(.75,0,snap);lock.position.set(0,LY+(t>1.98?Math.sin((t-1.98)*34)*.12*Math.exp(-(t-1.98)*5):0),0);lock.position.y+=9*(1-ss(.15,.9,t));lock.rotation.set(0,mix(-.95,0,face),(t>1.98?Math.sin((t-1.98)*30)*.07*Math.exp(-(t-1.98)*4):Math.sin(t*1.7)*.03));
      const wind=ss(2.8,3.15,t),thr=ss(3.15,3.3,t);ry=mix(ry,.55,wind)-thr*1.15;rz=wind*.35-thr*.55;fx-=wind*.5-thr*.7;if(t>3.22){held=false;const u=t-3.22;kx=fx+sc*2.2+u*4.6;ky=fy+5.2*u-3.9*u*u;kz=fz+u*11;krz=-u*13;kry=u*9;op=.8*(1-ss(3.5,3.8,t))}
      const rest=ss(3.9,4.7,t);if(rest>0){const bx=tall?-1.9:-3.1,by=LY+(tall?-1.2:-.4)+Math.sin(t*1.6)*.12;fx=mix(fx,bx+Math.sin(t*.7)*.35,rest);fy=mix(fy,by,rest);ry=mix(ry,-.55+Math.sin(t*.8)*.2,rest);rz=mix(rz,Math.sin(t*1.3)*.05,rest)}}
    else{hook.position.y=mix(1,1.75,snap);hook.rotation.y=snap*.9;const drop=Math.max(0,t-2.45);lock.position.set(drop*.8,LY-9*drop*drop,0);lock.rotation.set(0,mix(-.95,-.4,face),-drop*1.6+(t>1.98?Math.sin((t-1.98)*30)*.07*Math.exp(-(t-1.98)*4):0));const joy=ss(2.6,3.1,t);ry=mix(ry,-.6,joy);fy+=Math.sin(joy*PI)*1.1;rz=joy*Math.sin(t*9)*.12;fx+=ss(3.1,3.9,t)*(hw*2+4);op=.22+joy*.5;ry=mix(ry,0,ss(3,3.3,t))}
    if(held){kx=fx+Math.cos(ry)*sc*2.1+sc*.62;ky=fy+Math.sin(rz)*sc*2;kz=fz-Math.sin(ry)*sc*2}
    key.position.set(kx,ky,kz);key.rotation.set(held?kr:0,held?ry:kry,held?rz:krz);key.scale.setScalar(ks);key.visible=held||t<5;
    g.tick(t*1.1,1);g.open(op);g.g.position.set(fx,fy,fz);g.g.rotation.set(0,ry,rz);g.g.scale.setScalar(sc);
    nb-=dt;if(nb<0){nb=t>3.2&&t<3.7||open&&t>2.5&&t<3.2?.04:.35;bub.emit(fx+Math.cos(ry)*sc*2,fy+.1,fz-Math.sin(ry)*sc*2,sc*.3,Math.cos(ry),.2,-Math.sin(ry))}bub.tick(dt);
    const tight=open?0:1;L.forEach((l,n)=>{const dx=l.c%2?1:-1,dy=l.c<2?1:-1,u=l.i/(N-1),ex=dx*(hw+1.5),ey=dy*((tall?17:13)/2+1),sag=Math.sin(u*PI)*(open?.6:mix(1.4,.35,snap));let x=mix(dx*1.2,ex,u),y=mix(LY+dy*.5,ey,u)-sag,rx=0;const a=Math.atan2(ey-LY,ex-dx*1.2);let rr=0;if(open&&t>2.05){const d=Math.max(0,t-2.05-l.r*.25);y-=8*d*d;x+=dx*d*1.5;rr=d*6*(l.r-.5)}else if(!open&&t>1.98)y+=Math.sin((t-1.98)*28+u*9)*.12*Math.exp(-(t-1.98)*4);if(!open){const e=1-ss(0,.75,t-l.r*.1);x+=dx*e*(hw+3);y+=dy*e*9}E.set((l.i%2)*PI/2+rr,rr,a,'ZYX');M.compose(A.set(x,y,-.9),Q.setFromEuler(E),B);chain.setMatrixAt(n,M)});chain.instanceMatrix.needsUpdate=true;chain.frustumCulled=false;
    cam.lookAt(0,0,0);r.render(s,cam)}};
  return Object.assign(S,{stop(){removeEventListener('resize',size);r.dispose()}})}

const date=d=>{const x=new Date(d);return Number.isNaN(+x)?'':x.toLocaleDateString('en-US',{month:'long',day:'numeric'})};
function card(a){
  const what='<ul><li>Every open role, updated daily, with filters</li><li>Projects that help you stand out for each one</li><li>A tracker from saved to offer</li><li>Interview practice with solutions</li></ul>';
  // Only people who joined back when there was a free trial can land here.
  if(a.status==='trialing')return`<h2>This opens with your first payment</h2><p>${a.trialEnd?`Your first payment is on ${date(a.trialEnd)}.`:'It unlocks as soon as your first payment goes through.'}</p>${what}<a class="button big" href="./commerce.html">See my account</a>`;
  return`<h2>Internships come with full access</h2>${what}<a class="button big" href="./commerce.html">Get full access</a><p style="margin:16px 0 0">${a.signedIn?'Your free account':'A free account'} opens 5 company tours and 3 projects.</p>${a.signedIn?'<a class="alt" href="./tours.html">Go to my free tours</a>':'<a class="alt" href="./login.html?next=internships">I’m a member, sign in</a>'}`}
// custom(account) can give the card its own words, for pages other than internships.
export async function gate(root,custom=card){
  const a=await account(),ok=INTERNSHIP_STATUS.includes(a.status),still=matchMedia('(prefers-reduced-motion: reduce)').matches,box=root.querySelector('.gatecard');let seen=false;try{seen=sessionStorage.getItem('guppy-open')==='1'}catch{}
  if(ok&&(seen||still)){root.remove();return true}
  if(!ok){box.innerHTML=custom(a);root.classList.add('inpage');const t=document.querySelector('#teaser');if(t){t.hidden=false;try{const {teaser}=await import('./internships-teaser.js?v=1229c');await teaser(t)}catch(e){console.warn('No preview roles',e);t.hidden=true}}}
  let v=null;try{v=scene(root)}catch(e){console.warn('No 3D here',e)}
  if(!v){if(ok){root.remove();return true}root.classList.add('shown','flat');return false}
  if(!ok&&still){v.draw(6,false);root.classList.add('shown');return false}
  if(!ok){ // the scene waits until you scroll to it, then plays once
    let t0=0,seenIt=false,near=false;v.draw(0,false);
    new IntersectionObserver(e=>{for(const x of e){near=x.isIntersecting;if(x.intersectionRatio>=.45&&!t0)t0=performance.now()}},{threshold:[0,.45]}).observe(root);
    (function f(now){requestAnimationFrame(f);if(!near||!t0)return;const t=Math.max(0,(now-t0)/1000);v.draw(t,false);globalThis.__gate=t;if(!seenIt&&t>3.35){seenIt=true;root.classList.add('shown')}})(0);return false}
  return new Promise(done=>{const t0=performance.now();let over=false;const finish=()=>{if(over)return;over=true;try{sessionStorage.setItem('guppy-open','1')}catch{}root.classList.add('leaving');done(true);setTimeout(()=>{v.stop();root.remove()},700)};
    root.addEventListener('click',finish);
    (function f(now){const t=Math.max(0,(now-t0)/1000);if(over&&!root.isConnected)return;v.draw(t,true);globalThis.__gate=t;if(t>3.6)finish();requestAnimationFrame(f)})(t0)})}
