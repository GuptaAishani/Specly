// Everything that makes the street feel real: sky light, wet road with reflections, rooms behind the windows,
// eroded mountains, grass, leaves, jets with wingtip vortices and a rocket launch with shock diamonds.
import * as T from './vendor/three.module.min.js';
const END='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
export const SUN=new T.Vector3(-.085,.062,-1).normalize();
export const time={value:0};
const FOG=new T.Color(0xc98a72),FOGF=`const vec3 FC=vec3(${FOG.r.toFixed(4)},${FOG.g.toFixed(4)},${FOG.b.toFixed(4)});vec3 fg(vec3 c,float d){return mix(c,FC,smoothstep(45.,300.,d)*.96);}`;

/* ---------- sky: same colours, plus sun scattering and high cloud ---------- */
const SKY=`vec3 skyc(vec3 p,float t){float y=max(p.y,0.);vec3 c=mix(vec3(.96,.72,.54),vec3(.62,.22,.28),smoothstep(0.,.22,y));c=mix(c,vec3(.17,.03,.08),smoothstep(.15,.62,y));
 vec3 S=vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)});float m=max(dot(p,S),0.);
 // Rayleigh spreads soft and wide, Mie hugs the sun
 c+=vec3(.20,.085,.03)*(1.+m*m)*.38*exp(-y*4.5);c+=vec3(1.,.55,.26)*(.30*pow(m,22.)+.42*pow(m,240.));
 vec2 q=p.xz/(p.y+.13);float f=fb(q*vec2(.55,1.5)+vec2(t*.006,0.));float w=smoothstep(.50,.82,f)*smoothstep(.03,.16,y)*(1.-smoothstep(.5,.85,y));c=mix(c,mix(vec3(.90,.46,.40),vec3(1.,.80,.60),pow(m,5.)),w*.55);
 c+=vec3(1.,.93,.78)*smoothstep(.99935,.99965,m);return c;}`;
export function makeSky(){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{t:time,lin:{value:0}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 p;uniform float t,lin;${NOISE}${SKY}void main(){vec3 d=normalize(p);vec3 c=skyc(d,t);vec2 g=d.xz/(d.y+.2)*130.;vec2 i=floor(g);float st=step(.9965,h1(i));c+=st*smoothstep(.45,.0,length(fract(g)-.5))*smoothstep(.2,.5,d.y)*(.6+.5*sin(t*1.4+h1(i+3.)*40.));gl_FragColor=vec4(mix(c,pow(min(c,vec3(1.6)),vec3(2.2))*1.35,lin),1.);}`});
  const s=new T.Mesh(new T.SphereGeometry(600,48,32),m);s.renderOrder=-10;s.frustumCulled=false;return s}
// image based lighting: the sky itself lights every surface
export function skyLight(ren){const s=new T.Scene(),k=makeSky();k.material.uniforms.lin.value=1;k.scale.setScalar(.1);s.add(k);const g=new T.Mesh(new T.CircleGeometry(59,40),new T.MeshBasicMaterial({color:0x3a2320}));g.rotation.x=-Math.PI/2;g.position.y=-3;s.add(g);const p=new T.PMREMGenerator(ren),t=p.fromScene(s,.02,.1,100).texture;p.dispose();return t}

/* ---------- textures: colour, bump and roughness drawn together ---------- */
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,srgb,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const speck=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const v=rnd()*255|0;x.fillStyle=`rgba(${v},${v},${v},${a*rnd()})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}};
export function wallTextures(){
  const map=cnv(1024,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<5;j++){x.fillStyle=`rgba(40,12,16,${rnd()*.13})`;x.fillRect(i*128,j*102.4,128,102.4)}
    for(let i=0;i<150;i++){const a=rnd()*w,l=30+rnd()*170,y=((rnd()*5|0))*102.4;const g=x.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(50,20,16,.20)');g.addColorStop(1,'rgba(50,20,16,0)');x.fillStyle=g;x.fillRect(a,y,2+rnd()*9,l)}
    speck(x,w,h,9000,.07);x.strokeStyle='rgba(30,8,12,.55)';x.lineWidth=3;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke()}for(let j=0;j<=5;j++){x.beginPath();x.moveTo(0,j*102.4);x.lineTo(w,j*102.4);x.stroke()}
    const g=x.createLinearGradient(0,h*.55,0,h);g.addColorStop(0,'rgba(25,6,10,0)');g.addColorStop(1,'rgba(25,6,10,.5)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  const bump=cnv(1024,512,(x,w,h)=>{x.fillStyle='#c0c0c0';x.fillRect(0,0,w,h);speck(x,w,h,16000,.16);x.strokeStyle='#202020';x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke()}for(let j=0;j<=5;j++){x.beginPath();x.moveTo(0,j*102.4);x.lineTo(w,j*102.4);x.stroke()}x.fillStyle='#606060';for(let i=0;i<8;i++)for(let j=0;j<5;j++)for(const[a,b]of[[14,14],[114,14],[14,88],[114,88]]){x.beginPath();x.arc(i*128+a,j*102.4+b,4,0,7);x.fill()}});
  const rough=cnv(512,256,(x,w,h)=>{x.fillStyle='#b8b8b8';x.fillRect(0,0,w,h);speck(x,w,h,6000,.3)});
  return{map:tex(map,1),bumpMap:tex(bump),bumpScale:2.2,roughnessMap:tex(rough),roughness:.95}}
export function skinTextures(){
  const draw=b=>cnv(1024,1024,(x,w,h)=>{x.fillStyle=b?'#c8c8c8':'#f7f0e4';x.fillRect(0,0,w,h);if(!b){for(let i=0;i<16;i++)for(let j=0;j<12;j++){x.fillStyle=`rgba(90,50,40,${rnd()*.07})`;x.fillRect(i*64,j*85.3,64,85.3)}}
    x.strokeStyle=b?'#303030':'rgba(70,30,30,.42)';x.lineWidth=b?4:2;for(let j=0;j<=12;j++){x.beginPath();x.moveTo(0,j*85.3);x.lineTo(w,j*85.3);x.stroke()}for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke()}
    x.fillStyle=b?'#f4f4f4':'rgba(80,40,36,.4)';for(let j=0;j<=12;j++)for(let i=0;i<128;i++)x.fillRect(i*8+2,j*85.3+7,2.5,2.5);
    if(!b){for(let i=0;i<230;i++){const a=rnd()*w,l=60+rnd()*330;const g=x.createLinearGradient(0,h,0,h-l);g.addColorStop(0,`rgba(28,12,14,${.12+rnd()*.3})`);g.addColorStop(1,'rgba(28,12,14,0)');x.fillStyle=g;x.fillRect(a,h-l,3+rnd()*16,l)}x.fillStyle='#7a1a31';x.fillRect(470,120,54,470);x.fillStyle='#2c0a14';x.fillRect(100,0,22,h)}else{x.fillStyle='#fff';x.fillRect(100,0,22,h)}});
  return{map:tex(draw(0),1),bumpMap:tex(draw(1)),bumpScale:1.6}}
export function paveTextures(rx,ry){
  const c=b=>cnv(512,512,(x,w,h)=>{x.fillStyle=b?'#bbb':'#b9a596';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const o=j%2*64;if(!b){x.fillStyle=`rgba(${60+rnd()*60|0},${30+rnd()*30|0},30,${rnd()*.22})`;x.fillRect(i*128+o,j*128,128,128)}x.strokeStyle=b?'#222':'rgba(45,20,20,.6)';x.lineWidth=b?6:4;x.strokeRect(i*128+o,j*128,128,128);if(o)x.strokeRect(i*128+o-512,j*128,128,128)}speck(x,w,h,8000,b?.2:.12)});
  return{map:tex(c(0),1,rx,ry),bumpMap:tex(c(1),0,rx,ry),bumpScale:1.8}}

/* ---------- interior mapping: real looking rooms behind flat glass ---------- */
export function windows(cx,cy,ox=0,oy=0){return new T.ShaderMaterial({uniforms:{t:time,cs:{value:new T.Vector2(cx,cy)},of:{value:new T.Vector2(ox,oy)}},
  vertexShader:'varying vec3 q,e;varying vec3 wp;varying vec2 sd;void main(){q=position;e=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;sd=modelMatrix[3].xz+.37;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 q,e,wp;varying vec2 sd;uniform vec2 cs,of;uniform float t;${NOISE}${SKY}${FOGF}
  void main(){vec3 d=normalize(q-e);vec2 g=(q.xy+of)/cs;vec2 id=floor(g);vec2 f=(g-id)*cs;float H=h1(id+floor(sd)),H2=h1(id*3.1+floor(sd)+9.),H3=h1(id*7.7+floor(sd)+2.);float dep=4.+H*3.;
   vec3 inv=1./d;vec3 ro=vec3(f,0.);float tx=((d.x>0.?cs.x:0.)-ro.x)*inv.x,ty=((d.y>0.?cs.y:0.)-ro.y)*inv.y,tz=-dep*inv.z;float k=min(tx,min(ty,tz));vec3 p=ro+d*k;float z=-p.z;
   vec3 wall=mix(vec3(.62,.44,.30),vec3(.55,.22,.20),step(.55,H2));wall=mix(wall,vec3(.66,.60,.48),step(.82,H2));vec3 c;
   bool isY=ty<=tx&&ty<=tz,isZ=!isY&&tz<=tx;if(isY){if(d.y>0.){float l=step(abs(p.x-cs.x*.5),cs.x*.30)*step(fract(z*.55),.45);c=mix(wall*.55,vec3(2.6,2.1,1.35),l);}else c=vec3(.20,.10,.08)*(.7+.5*step(.5,fract(p.x*1.3)));}
   else if(isZ){c=wall*.85;vec2 u=p.xy/cs;float sh=step(.12,u.x)*step(u.x,.46)*step(.42,u.y)*step(u.y,.86);c=mix(c,vec3(.24,.10,.09)+.5*vec3(h1(floor(u*vec2(26.,9.)))*.8,.25,.18)*step(.2,fract(u.y*9.)),sh);float bd=step(.56,u.x)*step(u.x,.92)*step(.46,u.y)*step(u.y,.8);c=mix(c,vec3(.95,.90,.80),bd);c=mix(c,vec3(.45,.08,.14),bd*step(.72,vn(u*vec2(24.,30.)+H*30.)));}
   else c=wall*(.62+.3*step(.5,fract(z*.6)));
   // desk and a person, on a plane part way in
   {float s=(-dep*.45)*inv.z;vec3 o=ro+d*s;if(s<k&&o.x>0.&&o.x<cs.x){float dk=step(abs(o.x-cs.x*(.3+H3*.4)),cs.x*.24)*step(o.y,cs.y*.27)*step(cs.y*.21,o.y);vec2 a=o.xy-vec2(cs.x*(.3+H3*.4)+sin(t*.5+H*20.)*.07,cs.y*.36);float pe=max(step(length(a-vec2(0.,cs.y*.17)),cs.y*.062),step(abs(a.x),cs.y*.09*(1.-a.y*.4))*step(abs(a.y),cs.y*.12))*step(.45,H2);float mo=step(abs(a.x-.55),.3)*step(abs(a.y+.02),.2);c=mix(c,vec3(.10,.05,.05),max(dk,pe));c=mix(c,vec3(1.3,.95,.7),mo*step(.3,H3));}}
   float on=step(.27,H);c*=mix(.10,1.02*exp(-z*.15),on);float bl=step(.7,H3)*step(cs.y*(.45+.4*H2),f.y);c=mix(c,vec3(.62,.44,.29)*(on*.75+.10)*(.75+.25*step(.35,fract(f.y*7.))),bl);
   vec3 wd=normalize(wp-cameraPosition),N=normalize(cross(dFdx(wp),dFdy(wp)));if(dot(N,wd)>0.)N=-N;N=normalize(N+.012*vec3(vn(wp.zy*1.5)-.5));vec3 R=reflect(wd,N);R.y=abs(R.y);float F=.05+.95*pow(1.-max(dot(-wd,N),0.),4.);c=mix(c,pow(skyc(R,t),vec3(2.2))*1.25,clamp(F,0.,.85));
   vec2 b=min(f,cs-f);float fr=1.-smoothstep(.10,.13,min(b.x,b.y));float mu=1.-smoothstep(.035,.05,abs(f.x-cs.x*.5));fr=max(fr,mu);c=mix(c,vec3(.055,.018,.024)+.05*step(b.x,.03),fr);
   gl_FragColor=vec4(fg(c,length(wp-cameraPosition)),1.);${END}}`})}

/* ---------- the road: asphalt, cracks, worn paint, puddles and a true mirror pass ---------- */
export function road(len,lampGap){
  const u={t:time,refl:{value:null},mir:{value:1},res:{value:new T.Vector2(1,1)}};
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 w;uniform sampler2D refl;uniform float mir,t;uniform vec2 res;${NOISE}${SKY}${FOGF}
  void main(){vec2 p=w.xz;float d=length(w-cameraPosition);vec3 V=normalize(cameraPosition-w);float nr=1.-smoothstep(12.,60.,d);
   float g1=vn(p*34.),g2=vn(p*71.+3.),big=fb(p*vec2(.35,.09));float grain=mix(.5,g1*.6+g2*.4,nr);
   vec3 c=mix(vec3(.030,.021,.021),vec3(.085,.062,.056),grain)*(.72+.62*big);c+=vec3(.07,.05,.04)*smoothstep(.90,.97,g2)*nr*nr;
   float tr=smoothstep(.55,.0,abs(abs(abs(p.x)-3.1)-.85));c*=1.-.28*tr;                      // tyre tracks
   float cr=abs(fb(p*vec2(.55,.32)+7.)-.5);float ck=(1.-smoothstep(.0,.0075,cr))*step(.46,vn(p*.12+4.));c*=1.-.75*ck*nr;   // cracks
   float pa=step(.79,vn(floor(p*vec2(.3,.16))*7.3));vec2 pe=abs(fract(p*vec2(.3,.16))-.5);c*=1.-.30*pa*step(max(pe.x,pe.y),.44);      // patches
   float worn=smoothstep(.30,.52,fb(p*3.1)+.12*g1);float ln=(1.-smoothstep(.13,.155,abs(p.x)))*step(fract((p.y+30.)/7.),.45);ln=max(ln,1.-smoothstep(.06,.08,abs(abs(p.x)-5.95)));
   float zb=step(abs(p.y+5.),1.6)*step(abs(p.x),5.6)*step(.5,fract(p.x*.62));ln=max(ln,zb);c=mix(c,vec3(.72,.52,.33),ln*worn*.86);
   float pud=smoothstep(.565,.63,fb(p*vec2(.24,.15)+vec2(3.,9.))+.13*smoothstep(4.2,6.3,abs(p.x))-.03*g1*nr);float damp=smoothstep(.40,.56,fb(p*vec2(.21,.12)+vec2(3.,9.))+.05);c*=mix(1.,.52,damp);
   vec2 rp=vec2(vn(p*9.+t*.5)-.5,vn(p*9.-t*.4+5.)-.5);vec2 bn=vec2(g1-.5,g2-.5);float F=.035+.965*pow(1.-max(V.y,0.),4.6);float amt=mix(.40*damp+.13,1.,pud);
   vec2 uv=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y);vec2 ds=mix(bn*vec2(.030,.10)*mix(.22,1.,nr),rp*.006,pud);vec3 R=vec3(0.);
   if(mir>.5){R=texture2D(refl,uv+ds).rgb;if(pud<.98){R+=texture2D(refl,uv+ds*1.7+vec2(0.,.014)).rgb+texture2D(refl,uv-ds*1.3+vec2(0.,-.017)).rgb+texture2D(refl,uv+ds.yx*.7+vec2(.004,.036)).rgb;R*=.25;}}else{vec3 r=reflect(-V,normalize(vec3(ds.x*2.,1.,ds.y*2.)));r.y=abs(r.y);R=pow(skyc(r,t),vec3(2.2));}
   R=mix(R,R*vec3(.80,.72,.74),.8);c=mix(c,R,clamp(F*amt*1.1,0.,.86));
   float z=mod(p.y-1.+${(lampGap/2).toFixed(1)},${lampGap.toFixed(1)})-${(lampGap/2).toFixed(1)};float lp=exp(-(pow(abs(p.x)-5.2,2.)*.10+z*z*.045));c+=vec3(1.,.62,.30)*lp*(.075+.16*grain*grain)*(1.-pud*.6);
   gl_FragColor=vec4(fg(c,d),1.);${END}}`});
  const o=new T.Mesh(new T.PlaneGeometry(13.4,len),m);o.rotation.x=-Math.PI/2;return{mesh:o,u}}

/* ---------- mountains carved by simulated rain (ridge.webp holds slope and height) ---------- */
export async function mountains(url,cz,half){
  const im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=url});const N=512,c=cnv(N,N,x=>x.drawImage(im,0,0,N,N)),px=c.getContext('2d').getImageData(0,0,N,N).data;
  const A=384,B=72,P=new Float32Array((A+1)*(B+1)*3),U=new Float32Array((A+1)*(B+1)*2),I=[];const H=(a,b)=>px[((Math.min(N-1,b*(N-1)|0))*N+((a*N*3|0)%N))*4+2]/255;
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A,b=j/B,k=j*(A+1)+i,th=a*Math.PI*2,r=500-b*270,h=H(a,b)*Math.sin(Math.min(1,(1-b)*1.6)*Math.PI/2);P.set([Math.cos(th)*r,h*88-3,cz+Math.sin(th)*(r+half)],k*3);U.set([a*3,1-b],k*2);if(i<A&&j<B){I.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const t=new T.Texture(im);t.wrapS=T.RepeatWrapping;t.needsUpdate=true;
  return new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:t}},vertexShader:'varying vec3 w,n;varying vec2 v;void main(){v=uv;n=normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 w,n;varying vec2 v;uniform sampler2D m;${NOISE}void main(){vec3 s=texture2D(m,v).rgb;vec3 N=normalize(n);if(N.y<0.)N=-N;vec3 T1=normalize(cross(vec3(0,1,0),N)+1e-4),B1=cross(N,T1);N=normalize(N+(T1*(s.r-.5)+B1*(s.g-.5))*1.7);
     float L=max(dot(N,normalize(vec3(-.35,.42,-.62))),0.);float e=clamp(w.y/60.,0.,1.);vec3 c=mix(vec3(.17,.045,.06),vec3(.42,.17,.13),e+.3*(vn(w.xz*.09)-.5));c=mix(c,vec3(.80,.62,.52),smoothstep(.70,.86,e+.2*N.y)*smoothstep(.45,.75,N.y));c*=.35+1.5*L*vec3(1.2,.78,.55);
     float a=smoothstep(90.,620.,length(w-cameraPosition));a=clamp(a*.62+.34*exp(-w.y*.055),0.,.9);gl_FragColor=vec4(mix(c,vec3(.74,.36,.27),a),1.);${END}}`}))}

/* ---------- grass blades and leaves, moved by wind on the graphics card ---------- */
const plant=(leaf)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:time,m:{value:leaf}},defines:leaf?{LEAF:1}:{},vertexShader:`attribute vec4 a,b;uniform float t;varying vec2 v;varying vec3 w;varying float k,l;void main(){v=uv;k=b.x;vec3 p=position;float s=a.w;
   #ifdef LEAF
   float ca=cos(b.y),sa=sin(b.y),cb=cos(b.z),sb=sin(b.z);p*=s;p=vec3(p.x,p.y*cb,p.y*sb);p=vec3(p.x*ca+p.z*sa,p.y,-p.x*sa+p.z*ca);p+=vec3(sin(t*1.3+a.x+a.y),0.,cos(t*1.1+a.z))*.05;l=b.w;
   #else
   float ca=cos(b.y),sa=sin(b.y),y=uv.y;p.y*=s;float g=sin(t*1.5+a.x*.35+a.z*.22)*.5+sin(t*3.1+a.x+a.z)*.16;p.z+=y*y*(b.z+.10*g)*s*2.;p.x+=y*y*.07*g;p=vec3(p.x*ca+p.z*sa,p.y,-p.x*sa+p.z*ca);l=y;
   #endif
   vec4 q=modelMatrix*vec4(p+a.xyz,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`varying vec2 v;varying vec3 w;varying float k,l;uniform sampler2D m;${FOGF}void main(){
   #ifdef LEAF
   if(texture2D(m,v).a<.5)discard;vec3 c=mix(vec3(.105,.105,.030),vec3(.30,.235,.075),k);c=mix(c,vec3(.40,.105,.055),step(.86,k));c*=.28+1.05*l;
   #else
   vec3 c=mix(vec3(.045,.050,.014),mix(vec3(.21,.20,.055),vec3(.40,.29,.12),k),l);
   #endif
   float back=pow(max(dot(normalize(w-cameraPosition),vec3(-.085,.06,-.99)),0.),6.);c*=1.+1.5*back*vec3(1.2,.8,.4)*l;gl_FragColor=vec4(fg(c,length(w-cameraPosition)),1.);${END}}`});
const inst=(geo,mat,A,B)=>{const g=new T.InstancedBufferGeometry();g.index=geo.index;g.attributes.position=geo.attributes.position;g.attributes.uv=geo.attributes.uv;g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(B),4));g.instanceCount=A.length/4;let x=0,y=0,z=0,n=A.length/4,r=0;for(let i=0;i<A.length;i+=4){x+=A[i]/n;y+=A[i+1]/n;z+=A[i+2]/n}for(let i=0;i<A.length;i+=4)r=Math.max(r,Math.hypot(A[i]-x,A[i+1]-y,A[i+2]-z));g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),r+2);return new T.Mesh(g,mat)};
const blade=new T.PlaneGeometry(.045,1,1,3).translate(0,.5,0);{const p=blade.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1-p.getY(i)*.86))}
let gm,lm;const card=new T.PlaneGeometry(1,1);
export function grass(strips,n){gm??=plant(null);const A=[],B=[];for(let i=0;i<n;i++){const s=strips[i%strips.length];A.push(s[0]+rnd()*(s[1]-s[0]),.03,s[2]+rnd()*(s[3]-s[2]),.16+rnd()*rnd()*.42);B.push(rnd(),rnd()*6.28,.12+rnd()*.35,0)}return inst(blade,gm,A,B)}
export function leaves(trees,n){lm??=plant(tex(cnv(128,128,(x,w)=>{for(let i=0;i<30;i++){x.save();x.translate(18+rnd()*92,18+rnd()*92);x.rotate(rnd()*6.3);x.fillStyle='#fff';x.beginPath();x.ellipse(0,0,11,4.6,0,0,7);x.fill();x.restore()}}),0));const A=[],B=[];
  for(const[x,y,z,r]of trees)for(let i=0;i<n;i++){const u=rnd()*2-1,th=rnd()*6.28,q=Math.pow(rnd(),.4),s=Math.sqrt(1-u*u),lump=1+.22*Math.sin(th*3+x)*Math.cos(u*5);A.push(x+Math.cos(th)*s*r*q*lump,y+u*r*1.12*q*lump,z+Math.sin(th)*s*r*q*lump,.30+rnd()*.30);B.push(rnd(),rnd()*6.28,rnd()*3-1.5,Math.min(1,.32+q*.35+u*.33))}return inst(card,lm,A,B)}

/* ---------- soft puffs: steam on the pads, launch smoke, lamp glow ---------- */
const puffV=`attribute vec4 a,b;uniform float t;varying vec2 v;varying float o,k;varying vec3 w;`;
export function steam(spots){const A=[],B=[];for(const[x,y,z]of spots)for(let i=0;i<9;i++){A.push(x,y,z,i/9);B.push(rnd()*6.28,rnd(),.8+rnd()*.6,0)}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time},vertexShader:puffV+`void main(){v=uv-.5;float f=fract(a.w+t*.13*b.z);vec3 p=a.xyz+vec3(cos(b.x)*f*1.9+f*f*1.2,f*1.5+sin(f*3.)*.3,sin(b.x)*f*1.4);o=smoothstep(0.,.12,f)*(1.-f)*.42;k=b.y;float s=.5+f*2.3;vec4 q=viewMatrix*modelMatrix*vec4(p,1.);q.xy+=position.xy*s;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*q;}`,
   fragmentShader:`varying vec2 v;varying float o,k;varying vec3 w;${NOISE}${FOGF}uniform float t;void main(){float d=length(v)*2.;float n=fb(v*4.+k*20.+t*.2);float a=smoothstep(1.,.1,d+n*.7-.25)*o;if(a<.01)discard;gl_FragColor=vec4(fg(mix(vec3(.60,.40,.34),vec3(1.05,.86,.70),.5+v.y+n*.4),length(w-cameraPosition)),a);${END}}`});return Object.assign(inst(card,m,A,B),{frustumCulled:false})}
export function glows(pts){const A=[],B=[];for(const[x,y,z,s,blink]of pts){A.push(x,y,z,s);B.push(blink?1:0,rnd()*6,0,0)}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time},vertexShader:puffV+`void main(){v=uv-.5;k=b.x;o=b.x>.5?step(.55,fract(t*.55+b.y)):1.;vec4 q=viewMatrix*modelMatrix*vec4(a.xyz,1.);o*=exp(q.z*.006);q.xyz*=.985;q.xy+=position.xy*a.w;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec2 v;varying float o,k;void main(){float d=length(v)*2.;float a=pow(max(1.-d,0.),2.6)*.75+pow(max(1.-d*4.,0.),2.);gl_FragColor=vec4(mix(vec3(1.,.68,.36),vec3(1.,.16,.14),k)*a*o,1.);}`});return Object.assign(inst(card,m,A,B),{frustumCulled:false})}

/* ---------- crepuscular rays ---------- */
export function rays(){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float t;${NOISE}void main(){vec2 p=(v-vec2(.45,.10))*vec2(2.1,1.);float r=length(p),a=atan(p.y,p.x);float s=vn(vec2(a*9.+t*.03,2.))*.6+vn(vec2(a*23.-t*.05,7.))*.4;s=smoothstep(.42,.80,s);float f=s*exp(-r*2.5)*smoothstep(.02,.12,r)*smoothstep(0.,.10,v.y)*smoothstep(1.,.75,v.y)*smoothstep(0.,.15,v.x)*smoothstep(1.,.85,v.x);gl_FragColor=vec4(vec3(1.,.60,.34)*f*.40,1.);}`});const o=new T.Mesh(new T.PlaneGeometry(420,200),m);o.frustumCulled=false;return o}
export function shafts(n,gap){const g=new T.PlaneGeometry(1,1),A=[],B=[];for(let i=0;i<n;i++){for(let j=0;j<2;j++){A.push(0,0,-i*gap+1+j*2.2-1,1);B.push(rnd(),j,0,0)}}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:time},vertexShader:puffV+`void main(){v=uv;k=b.x;vec3 p=mix(vec3(-17.5,13.,-7.),vec3(8.,0.,9.),uv.x)+vec3(0.,(uv.y-.5)*3.6,0.)+vec3(0.,0.,a.z);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec2 v;varying float k;varying vec3 w;uniform float t;${NOISE}void main(){float d=length(w-cameraPosition);float a=sin(v.x*3.14)*pow(sin(v.y*3.14),1.6)*(.55+.45*fb(w.xz*.25+t*.05))*smoothstep(5.,16.,d)*(1.-smoothstep(120.,230.,d));gl_FragColor=vec4(vec3(1.,.58,.32)*a*.105,1.);}`});return Object.assign(inst(g,m,A,B),{frustumCulled:false})}

/* ---------- jets with wingtip vortices ---------- */
export function jets(paint){const g=new T.Group(),mk=()=>{const j=new T.Group(),s=(p,d)=>{const q=new T.Shape(p.map(a=>new T.Vector2(...a)));return new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:false}).rotateX(Math.PI/2)};
    j.add(new T.Mesh(new T.LatheGeometry([[0,-7],[.35,-5.6],[.75,-3],[.85,1],[.7,4.4],[.5,5]].map(a=>new T.Vector2(...a)),20).rotateX(Math.PI/2),paint),new T.Mesh(s([[0,-2],[4.6,2.7],[4.6,3.7],[0,3.4],[-4.6,3.7],[-4.6,2.7]],.14),paint),new T.Mesh(s([[0,3],[2.1,4.7],[2.1,5.4],[-2.1,5.4],[-2.1,4.7]],.12),paint));for(const x of[-.55,.55]){const f=new T.Mesh(new T.BoxGeometry(.1,1.9,1.5),paint);f.position.set(x,1.1,4);f.rotation.z=-x*.5;j.add(f)}
    const burn=new T.Mesh(new T.ConeGeometry(.42,3.4,14,1,true).rotateX(Math.PI/2).translate(0,0,6.6),new T.MeshBasicMaterial({color:new T.Color(3,1.5,.6),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));j.add(burn);
    for(const x of[-4.6,4.6]){for(const r of[0,Math.PI/2]){const p=new T.PlaneGeometry(1,1,1,160);const m=new T.Mesh(p,trail);m.position.set(x,0,3.7);m.userData.r=r;m.material=trail.clone();m.material.uniforms={t:time,sd:{value:x>0?1:-1},rr:{value:r}};m.frustumCulled=false;j.add(m)}}return j};
  const trail=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`uniform float t,sd,rr;varying float s,v;${NOISE}void main(){s=uv.y;v=uv.x-.5;float L=s*150.;float W=.10+s*1.15,A=.05+s*1.5;float a=L*.55*sd-t*5.;vec3 p=vec3(cos(a)*A+(vn(vec2(L*.12,3.+sd))-.5)*s*3.-sd*s*1.6,sin(a)*A-s*2.6,L);p+=vec3(cos(rr),sin(rr),0.)*v*W*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying float s,v;${NOISE}void main(){float a=pow(1.-abs(v)*2.,1.5)*pow(1.-s,1.6)*smoothstep(0.,.012,s)*(.6+.55*vn(vec2(s*110.,v*3.)));gl_FragColor=vec4(mix(vec3(1.,.93,.84),vec3(1.,.66,.54),s),a*.72);}`});
  const a=mk(),b=mk();b.position.set(11,-1.6,9);g.add(a,b);g.userData.tick=(t,z)=>{const f=(t%19)/19,k=f*2-.35;g.visible=k<1.7;g.position.set(26-k*52,34+Math.sin(k*2)*3,z+45-k*330);g.rotation.set(.03,.16,-.42+Math.sin(k*2.6)*.35)};return g}

/* ---------- far off launch: plume with shock diamonds, smoke column ---------- */
export function launch(rocketMesh){const g=new T.Group(),r=new T.Group();r.add(rocketMesh);g.add(r);const st={value:0};
  const plume=new T.Mesh(new T.PlaneGeometry(1,1,1,1).translate(0,-.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time,p:st},vertexShader:'varying vec2 v;void main(){v=vec2(position.x*2.,-position.y);vec4 q=modelViewMatrix*vec4(0.,position.y*52.,0.,1.);q.x+=position.x*15.;gl_Position=projectionMatrix*q;}',
    fragmentShader:`varying vec2 v;uniform float t,p;${NOISE}void main(){float y=v.y,x=abs(v.x);float w=.20+y*.55;float fl=fb(vec2(v.x*4.,y*9.-t*9.));float body=smoothstep(w,w*.25,x+fl*.16*y)*pow(1.-y,1.5);
      // Mach diamonds: standing shock cells that shrink and fade down the plume
      float n=fract(y*9.5),c=floor(y*9.5);float dw=.17*(1.-c*.09);float di=smoothstep(dw,.0,x*(1.+2.2*abs(n-.5)*2.)+abs(n-.5)*.16)*exp(-c*.33)*step(c,7.);
      vec3 k=mix(vec3(1.,.62,.26),vec3(1.,.25,.20),y)*body*1.6+vec3(1.,.95,.86)*di*1.9;gl_FragColor=vec4(k*p,1.);}`}));plume.frustumCulled=false;plume.position.y=1;r.add(plume);
  const A=[],B=[];for(let i=0;i<70;i++){A.push((rnd()-.5)*8,0,0,i/70);B.push(rnd()*6.28,rnd(),rnd(),rnd()-.5)}const y={value:0};
  const sm=inst(card,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time,y,p:st,age:{value:0}},vertexShader:puffV+`uniform float y,age;void main(){v=uv-.5;k=b.y;float h=a.w*a.w*150.;float on=smoothstep(h,h+16.,y+14.);float ag=max(age-h*.03,0.);vec3 p=vec3(b.w*(8.+ag*4.)*(1.+3.*(1.-a.w)*(1.-a.w))+sin(h*.07)*ag*.8,h+(1.-a.w)*b.z*6.,b.w*4.);o=on*exp(-ag*.10);float s=(9.+ag*3.2)*(.8+b.z*.6);vec4 q=viewMatrix*modelMatrix*vec4(p,1.);q.xy+=position.xy*s;w=p;gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec2 v;varying float o,k;varying vec3 w;${NOISE}uniform float t,p;void main(){float n=fb(v*3.6+k*31.);float a=smoothstep(.95,.25,length(v)*2.+n*.8-.25)*o*.8;if(a<.01)discard;vec3 c=mix(vec3(.46,.20,.18),vec3(1.,.72,.54),clamp(.42+v.y*1.1+n*.45,0.,1.));gl_FragColor=vec4(c,a);${END}}`}),A,B);sm.frustumCulled=false;g.add(sm);
  g.userData.tick=(t)=>{const T0=30,f=(t+T0-4)%T0,go=Math.max(0,f-4),h=go<16?.55*go*go*1.05+go*.6:400;r.position.y=h;r.visible=h<210;st.value=f>2.6?Math.min(1,(f-2.6)*1.6)*(.9+.1*Math.sin(t*50)):0;y.value=f>2.6?h+(f-2.6)*1.5:-30;sm.material.uniforms.age.value=go};return g}

/* ---------- joins still parts that share a material, so phones draw far less ---------- */
export function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),gone=[];
  const go=o=>{if(o.userData.spin||o.userData.bob||o.userData.keep)return;const m=o.material;if(o.isMesh&&!m.transparent&&m.visible&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial&&!m.map)){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o);gone.push(o)}for(const c of [...o.children])go(c)};for(const c of [...root.children])go(c);
  for(const[m,L]of by){const P=[],N=[],U=[],I=[];let n=0;const nm=new T.Matrix3(),v=new T.Vector3();for(const o of L){const g=o.geometry,M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(M);const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,flip=M.determinant()<0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}const ix=g.index;const c=ix?ix.count:p.count;for(let i=0;i<c;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,d=ix?ix.getX(i+2):i+2;flip?I.push(n+a,n+d,n+b):I.push(n+a,n+b,n+d)}n+=p.count}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const o=new T.Mesh(g,m);o.castShadow=!!m.isMeshStandardMaterial;o.receiveShadow=true;root.add(o)}
  for(const o of gone){if(o.children.length){const e=new T.Group();e.position.copy(o.position);e.quaternion.copy(o.quaternion);e.scale.copy(o.scale);for(const c of [...o.children])if(!gone.includes(c))e.add(c);if(e.children.length)o.parent.add(e)}o.removeFromParent()}}
