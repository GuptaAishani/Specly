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
  const hull=[[.1,-2.05],[.26,-1.75],[.5,-1.35],[.78,-.85],[.99,-.3],[1.08,.25],[1.06,.8],[.98,1.15]];
  const half=(pts,top)=>lie(lathe(pts,18,top?PI:0,PI));
  // after lying down, one half of the turn is the back and the other the belly
  add([[half(hull,true),WINE],[half(hull,false),CREAM]]);
  add([[lie(lathe([[.93,1.14],[.9,.5],[.5,-.6],[0,-.7]],24)),INK]]);
  const jaw=top=>{const p=new T.Group();p.position.set(1.15,top?.5:-.5,0);const pts=[[.98,1.15],[.93,1.4],[.76,1.7],[.45,1.93],[0,2.02]];const m=add([[half(pts,top),top?WINE:CREAM],[half(pts.map(([r,y])=>[r*.94,y-.05]),top),INK]],p);m.position.set(-1.15,top?-.5:.5,0);g.add(p);return p};
  const up=jaw(true),lo=jaw(false);
  const eye=z=>[[new T.SphereGeometry(.3,24,16).scale(1,1,.42).translate(.82,.5,z*.94),'#fffaf0'],[new T.SphereGeometry(.17,20,14).scale(1,1,.5).translate(.88,.5,z*1.02),INK],[new T.SphereGeometry(.06,10,8).translate(.94,.57,z*1.1),'#ffffff']];
  const ports=z=>[0,1,2].map(i=>[new T.SphereGeometry(.1,14,10).scale(1,1,.4).translate(-.65+i*.36,.45,z*(.74+i*.07)),SAND]);
  const cheek=z=>[[new T.SphereGeometry(.14,14,10).scale(1,1,.3).translate(.62,-.3,z*1.0),'#e6a397']];
  add([...eye(1),...eye(-1),...ports(1),...ports(-1),...cheek(1),...cheek(-1),[plate([[-.75,.7],[-.95,1.65],[-.45,1.75],[.25,1.0]],.12),CAMEL]]);
  const wing=z=>{const w=plate([[-.55,0],[.35,0],[.05,1.5],[-.45,1.5]],.12).rotateX(z*PI/2).translate(0,-.35,z*.85);return[[w,ROSE],[lie(lathe([[0,-.45],[.17,-.3],[.2,.2],[.12,.42],[0,.46]],16)).translate(.2,-.35,z*1.65),CAMEL]]};
  add([...wing(1),...wing(-1)]);
  const props=[1,-1].map(z=>{const m=add([0,1,2].map(i=>[box(.05,1.0,.13,0,.25,0).rotateX(i*PI*2/3),INK]));m.position.set(.68,-.35,z*1.65);return m});
  const tail=new T.Group();tail.position.set(-1.95,0,0);add([[plate([[.12,.12],[-.55,.75],[-1.15,1.25],[-.92,.45],[-.86,0],[-.92,-.45],[-1.15,-1.25],[-.55,-.75],[.12,-.12]],.1),ROSE],[plate([[0,.06],[-.8,.5],[-.72,.0],[-.8,-.5],[0,-.06]],.13),WINE]],tail);g.add(tail);
  return{g,open:x=>{up.rotation.z=x*1.05;lo.rotation.z=-x*1.05},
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
