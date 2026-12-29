// The printed-ink sky: flat bands of colour that bend like contour lines. Used behind the rockets and at the top of every page.
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
export const palettes={
  clinic:['#fdf2ee','#f8ddd6','#efc2ba','#e2a59d','#cb857f'],volt:['#f6f3ea','#dfe3dd','#bfcac8','#94a9ab','#6b8488'],market:['#f8f4e3','#ebe6c8','#d6d4a8','#b9b985','#959662'],
  dawn:['#fbf3e4','#f4e5ce','#ebd3b4','#dfba99','#cf9a86'],
  garage:['#fbf4e2','#f3e6c6','#e8d3a4','#d9b981','#c89a63'],
  road:['#f6e3c3','#eac79a','#d99c78','#c4766a','#a8505a'],
  climb:['#e6b893','#cf8272','#a63f4c','#7a1a31','#560f22'],
  parts:['#fbf2e2','#f3e4cb','#ead3b3','#dfbe99','#d3a585'],
  merge:['#d99a80','#ad4a52','#7d1b33','#581023','#3a0a17'],
  orbit:['#6b1629','#531022','#410c1a','#320913','#26070e'],
  deep:['#430d1c','#330a15','#28080f','#1f060c','#170408'],
  tours:['#f6e8d1','#ecd3ae','#dfbb90','#d1a277','#c08a60'],
  projects:['#f0ecda','#dfdcc2','#cac8a6','#b3b38d','#9c9f78'],
  internships:['#fae7de','#f1cfc4','#e6b2a7','#d9938c','#c97672'],
  company:['#fbf3e4','#f3e2c9','#e8ccaa','#dbb38f','#cc9a7c'],
  role:['#f5e2de','#e8c6c6','#d6a4a9','#c18289','#aa666f']};
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec2 R;uniform float t,sun,stars,sunY,lift;uniform vec3 c[5];uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 pal(float x){x=clamp(x,0.,4.);vec3 r=c[0];r=mix(r,c[1],step(.5,x));r=mix(r,c[2],step(1.5,x));r=mix(r,c[3],step(2.5,x));return mix(r,c[4],step(3.5,x));}
vec3 band(float x){float w=fwidth(x)*.8;vec3 a=pal(x-w),b=pal(x),d=pal(x+w);return (a+b+d)/3.;}
void main(){vec2 u=gl_FragCoord.xy/R.y;float A=R.x/R.y;vec2 q=u*vec2(1.15,1.7)+vec2(t*.018,-lift);
float w=n(q*1.3+vec2(0,t*.03))*.62+n(q*2.7-vec2(t*.04,0))*.24+n(q*5.5)*.06;
float f=(u.y*.82+(w-.46)*1.05+m.y*.03)*4.6;vec3 k=band(f);
float l=abs(fract(f*3.)-.5)/fwidth(f*3.);k=mix(k,k*1.07+.015,(1.-smoothstep(.5,1.4,l))*.8);
if(sun>.001){vec2 s=u-vec2(A*.5+m.x*.02,sunY);float r=length(s)+(w-.45)*.05;float g=r/(.40*sun);vec3 y=vec3(.80,.42,.38);float e=fwidth(g);k=mix(k,mix(c[1],y,.42),(1.-smoothstep(1.32-e,1.32+e,g))*.8);k=mix(k,y,1.-smoothstep(1.-e,1.+e,g));}
if(stars>.001){vec2 g=u*46.;vec2 i=floor(g);float a=h(i);vec2 o=fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.7;float z=smoothstep(.1*a,.0,length(o))*step(.86,a);k+=z*stars*(.55+.45*sin(t*1.5+a*90.));}
gl_FragColor=vec4(k,1.);}`;
export function makeSky(cv,name){
  const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl||!gl.getExtension('OES_standard_derivatives'))return null;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
  const U=Object.fromEntries(['R','t','sun','stars','sunY','lift','c','m'].map(k=>[k,gl.getUniformLocation(p,k)]));
  const P=Object.fromEntries(Object.entries(palettes).map(([k,v])=>[k,v.flatMap(hex)]));const col=new Float32Array(P[name||'dawn']);
  const S={size(){const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h)},
    mix(a,b,x){for(let i=0;i<15;i++)col[i]=P[a][i]+(P[b][i]-P[a][i])*x},
    draw({t=0,sun=0,sunY=.4,stars=0,lift=0,mx=0,my=0}={}){gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.t,t);gl.uniform1f(U.sun,sun);gl.uniform1f(U.sunY,sunY);gl.uniform1f(U.stars,stars);gl.uniform1f(U.lift,lift);gl.uniform2f(U.m,mx,my);gl.uniform3fv(U.c,col);gl.drawArrays(gl.TRIANGLES,0,3)}};
  return S}
// Page tops: a slow, quiet version. Stops when it is off screen, and stays still for people who ask for less motion.
export function pageSky(name){
  const cv=document.createElement('canvas');cv.className='pagesky';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);document.body.classList.add('has-sky');
  let S;try{S=makeSky(cv,name)}catch{}if(!S){cv.style.background=palettes[name][1];return}
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let on=true,last=0;
  const go=ms=>{if(on&&ms-last>32){last=ms;S.size();S.draw({t:ms/1000+20,lift:scrollY*.0006})}if(!still)requestAnimationFrame(go)};
  new IntersectionObserver(e=>on=e[0].isIntersecting).observe(cv);requestAnimationFrame(go);if(still)addEventListener('resize',()=>{last=0;requestAnimationFrame(go)})}
