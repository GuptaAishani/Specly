// Lift-off: billowing smoke that is lit by the engines, white-hot exhaust, and the trails left behind on the way up.
import * as T from './vendor/three.module.min.js';
const HASH=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
export function makeLaunch(ren,rockets,small){
  let ready=false;const N=rockets.length,g=new T.Group(),tex=new T.TextureLoader().load('./smoke.webp',t=>{ready=true;t.needsUpdate=true}),rnd=(a=1,b=0)=>b+(a-b)*Math.random();
  const U={t:{value:0},sm:{value:0},fire:{value:0},trail:{value:0},wide:{value:1},map:{value:tex},rx:{value:new Float32Array(N)},ry:{value:new Float32Array(N)},pw:{value:new Float32Array(rockets.map(r=>Math.min(1.25,.45+r.h/110)))}};
  // smoke.webp holds four clouds simulated in 3D: red is light from the sun, green is light from below, blue is soft sky light
  tex.colorSpace=T.NoColorSpace;tex.anisotropy=4;
  // one sprite per puff: where it starts, where it is pushed, and when
  const P=[],bank=small?170:400,per=small?7:13;
  for(let i=0;i<bank;i++){const k=i%N,r=rockets[k],big=.55+r.h/125,layer=Math.random(),back=layer<.56,edge=Math.abs(r.x)/12;const side=Math.random()<.5?-1:1;
    P.push({k,z:back?-1.4-Math.random()*3.2:1.0+Math.random()*2.4,s:(back?rnd(2.5,1.1):rnd(1.7,.6))*big*(small?1.15:1),vx:side*Math.pow(Math.random(),.7)*(back?3.2:2.4)+(r.x>0?1:-1)*edge*edge*2.6,up:back?Math.pow(Math.random(),1.25)*(3.0+4.4*edge*edge)*big:Math.random()*.55,d:Math.random()*.55,ty:0})}
  for(let k=0;k<N;k++)for(let i=0;i<per;i++){const f=rockets[k].flames[i%rockets[k].flames.length];P.push({k,z:f[1]*.5-.25,s:f[2]*rnd(3.4,2.2)+.16,vx:f[0],up:f[3],d:(i+Math.random()*.6)/per,ty:1})}
  P.sort((a,b)=>a.z-b.z);
  const geo=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(2,2);geo.index=q.index;geo.setAttribute('position',q.attributes.position);
  const A=new Float32Array(P.length*4),B=new Float32Array(P.length*4),C=new Float32Array(P.length*4);P.forEach((p,i)=>{A.set([p.k,p.z,p.s,p.ty],i*4);B.set([p.vx,p.up,p.d,Math.random()],i*4);C.set([Math.floor(Math.random()*2),Math.floor(Math.random()*2),(Math.random()-.5)*.8,(Math.random()<.5?-1:1)*(.02+Math.random()*.05)],i*4)});
  geo.setAttribute('a',new T.InstancedBufferAttribute(A,4));geo.setAttribute('b',new T.InstancedBufferAttribute(B,4));geo.setAttribute('c',new T.InstancedBufferAttribute(C,4));geo.instanceCount=P.length;
  const smoke=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`attribute vec4 a,b,c;uniform float t,sm,fire,trail,wide,rx[${N}],ry[${N}],pw[${N}];varying vec2 uvv;varying float wy,al,er,glow,kind,sd;
    void main(){int id=int(a.x+.5);vec3 p;float sc,age,rot=c.z+sin(t*abs(c.w)*2.+c.z*9.)*.10;kind=a.w;sd=b.w;al=1.;er=.02;
      if(a.w<.5){age=sm*1.55-b.z;float e=1.-pow(1.-clamp(age,0.,1.),2.4);p=vec3(rx[id]+b.x*e*wide,a.z*.34+b.y*e*(.72+.28*e),a.y*(.6+.4*e));sc=age<=0.?0.:a.z*(.30+1.10*pow(e,.75));p.x+=sin(t*.33+b.w*20.)*.10;p.y+=sin(t*.45+b.w*31.)*.07;rot+=(1.-e)*1.6*(b.w-.5);er=.02+.30*smoothstep(1.05,1.5,age);}
      else{age=fract(t*.62+b.z);float v=age;p=vec3(rx[id]+b.x*(1.+v*1.4)+(b.w-.5)*v*a.z*2.4,ry[id]-b.y*1.05-v*6.4,a.y);sc=a.z*(.50+2.1*v)*step(.001,trail);rot+=age*1.2*(b.w-.5);al=smoothstep(0.,.14,v)*(1.-smoothstep(.45,1.,v))*trail;er=.02+.45*v;}
      float G=0.;for(int i=0;i<${N};i++){vec2 f=vec2(rx[i],max(.1,ry[i]-1.0*pw[i]))-p.xy;f.x*=.72;G=max(G,pw[i]*exp(-max(0.,length(f)-.25-sc*.16)*.86));}glow=G*fire;
      float co=cos(rot),si=sin(rot),zz=0.;uvv=(c.xy+position.xy*.5+.5)*.5;vec2 r=mat2(co,si,-si,co)*position.xy;vec3 W=p+vec3(r*sc,0.);wy=W.y;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
    fragmentShader:`precision highp float;uniform sampler2D map;uniform float fire,sm;varying vec2 uvv;varying float wy,al,er,glow,kind,sd;
    void main(){vec4 s=texture2D(map,uvv);float a=smoothstep(er,er+.75,s.a)*al;float up=kind<.5?smoothstep(0.,6.,wy):.6;if(kind<.5)a*=smoothstep(-.25,.55,wy);if(a<.008)discard;
      // warm white in the sun, brown-grey in the folds, darker low down where the cloud shades itself
      float sun=s.r*mix(.62,1.05,up),sky=s.b*mix(.55,1.,up);vec3 c=vec3(.29,.215,.225)+vec3(.80,.78,.745)*sun*.98+vec3(.20,.17,.20)*sky;c*=.93+.14*sd;c=mix(vec3(dot(c,vec3(.33))),c,1.05);
      // fire light: deep orange in the folds, gold on the lumps that face it, white right next to the engines
      float g=glow*(.25+1.05*s.g);c=mix(c,c*vec3(.86,.62,.46),clamp(glow*1.1,0.,.75));c+=vec3(1.0,.44,.10)*g*.95+vec3(.35,.34,.16)*g*g*1.1;c=mix(c,vec3(1.,.97,.86),smoothstep(.95,1.5,g+glow*.25));
      gl_FragColor=vec4(min(c,vec3(1.)),a);}`}));smoke.frustumCulled=false;smoke.renderOrder=3;g.add(smoke);
  // exhaust: a card for each engine group. White in the middle, gold, then orange where it tears apart
  const fl=[];rockets.forEach((r,k)=>r.flames.forEach(f=>fl.push([k,...f])));const fg=new T.InstancedBufferGeometry();fg.index=q.index;fg.setAttribute('position',q.attributes.position);
  const fa=new Float32Array(fl.length*4),fb=new Float32Array(fl.length*2);fl.forEach(([k,x,z,rad,len],i)=>{fa.set([k,x,z+.05,rad],i*4);fb.set([len,Math.random()*40],i*2)});fg.setAttribute('a',new T.InstancedBufferAttribute(fa,4));fg.setAttribute('b',new T.InstancedBufferAttribute(fb,2));fg.instanceCount=fl.length;
  const fv=(w,l)=>`attribute vec4 a;attribute vec2 b;uniform float t,fire,rx[${N}],ry[${N}];varying vec2 q;varying float sd,ln;void main(){int id=int(a.x+.5);q=position.xy;sd=b.y;float L=b.x*${l}*(.25+.75*fire)*(1.+.05*sin(t*37.+b.y));L=min(L,ry[id]+.55);ln=L/a.w;vec3 p=vec3(rx[id]+a.y+q.x*a.w*${w},0.,a.z);`;
  const flame=new T.Mesh(fg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:fv('4.6','1.75')+`p.y=ry[id]+.06-(.5-q.y*.5)*L;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`precision highp float;varying vec2 q;varying float sd,ln;uniform float t,fire;${HASH}
    void main(){float d=.5-q.y*.5,y=d*ln,x=q.x*4.6;vec2 s=vec2(x*1.15+sd,y*.55-t*7.5);float n=vn(s)*.55+vn(s*2.3+4.)*.29+vn(s*5.1-t*2.)*.16;x+=(n-.5)*(.35+2.6*d);
      float w=.86+1.05*d+.22*sin(d*3.1);float r=abs(x)/w;float body=1.-smoothstep(.72,1.18+.2*d,r+(n-.5)*.9*d);float tail=1.-smoothstep(.42,1.,d+(n-.5)*.55);float i=body*tail;
      float hot=(1.-smoothstep(.10,.98,r))*(1.-smoothstep(.45,.98,d+(n-.5)*.35))+.10*sin(y*2.6-t*.0)*(1.-d)*(1.-smoothstep(0.,.8,r));
      vec3 c=mix(vec3(.66,.13,.13),vec3(.96,.42,.13),smoothstep(.02,.24,hot));c=mix(c,vec3(1.,.76,.32),smoothstep(.18,.44,hot));c=mix(c,vec3(1.,.985,.93),smoothstep(.36,.64,hot));
      float a=clamp(i*1.25,0.,1.)*min(1.,fire*2.5);a*=smoothstep(0.,.012,d);
      gl_FragColor=vec4(c*a,a*mix(.72,1.,smoothstep(.1,.5,hot)));}`}));flame.frustumCulled=false;flame.renderOrder=4;g.add(flame);
  // the glare around it
  const glare=new T.Mesh(fg,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor,uniforms:U,vertexShader:fv('15.','2.9')+`p.y=max(.35,ry[id]-b.x*.55)+q.y*b.x*1.45;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 q;varying float sd,ln;uniform float t,fire;void main(){float r=length(q);float g=pow(max(0.,1.-r),2.6)*fire*(.92+.08*sin(t*43.+sd));gl_FragColor=vec4(vec3(1.,.62,.27)*g*.62+vec3(1.,.95,.8)*pow(g,3.)*.5,0.);}`}));glare.frustumCulled=false;glare.renderOrder=5;g.add(glare);
  const lamp=new T.DirectionalLight('#ff9b4a',0);lamp.position.set(.5,-6,4);g.add(lamp);
  return{group:g,update({sec,sm,fire,trail,wide,low}){const on=fire>.002||sm>0;g.visible=on;lamp.intensity=on?fire*2.4:0;if(!on||!ready){g.visible=on&&ready;return}U.t.value=sec%1000;U.sm.value=sm;U.fire.value=fire;U.trail.value=trail;U.wide.value=wide;rockets.forEach((r,i)=>{U.rx.value[i]=r.X;U.ry.value[i]=r.y0+(r.key==='shuttle'?.1:0)});smoke.visible=sm>0||trail>0;flame.visible=glare.visible=fire>.002;geo.instanceCount=low?Math.floor(P.length*.6):P.length}}}
