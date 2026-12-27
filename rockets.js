// Simplified models of real rockets, all drawn to the same scale (1 unit = 10 metres).
// Every rocket is a list of parts so it can fly, come apart and be put back together.
import * as T from './vendor/three.module.min.js';
const V=T.Vector2,TAU=Math.PI*2;
const W='#fbf5ea',K='#2c0a14',STEEL='#c9bdb2',ORANGE='#b4502f',GOLD='#cf9f55',GREEN='#a9aa82',COPPER='#c07a55',RED='#8c1730',BLUE='#7a1a31',GREY='#94827c';
export const lathe=(pts,n=30,a=0,l=TAU)=>new T.LatheGeometry(pts.map(p=>new V(Math.max(p[0],.0005),p[1])),n,a,l);
const tube=(r,y0,y1,n)=>lathe([[r,y0],[r,y1]],n);
const cone=(r0,r1,y0,y1,n)=>lathe([[r0,y0],[r1,y1]],n);
const capsule=(r,y0,y1,n=26)=>{const p=[],c=r*.55;for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;p.push([Math.sin(a)*r,y0+c-Math.cos(a)*c])}for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;p.push([Math.cos(a)*r,y1-c+Math.sin(a)*c])}return lathe(p,n)};
const ogive=(r,y0,h,n=30,a=0,l=TAU)=>{const p=[];for(let i=0;i<=12;i++){const t=i/12;p.push([r*Math.sqrt(1-Math.pow(t,2.1)),y0+h*t])}return lathe(p,n,a,l)};
export const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
export const plate=(pts,d)=>{const s=new T.Shape(pts.map(p=>new V(...p)));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)};
const at=(g,x,z)=>g.translate(x,0,z);
const around=(n,f,off=0)=>Array.from({length:n},(_,i)=>f(off+i/n*TAU,i)).flat();
const turn=(g,a)=>g.rotateY(-a);
// a bell nozzle hanging down from y
const bell=(r,y,n=16)=>[[lathe([[r*.3,y],[r*.26,y-r*.35],[r*.55,y-r*.95],[r*.82,y-r*1.55],[r*.98,y-r*2.3]],n),COPPER],[lathe([[r*.45,y+r*.3],[r*.45,y],[r*.3,y]],10),STEEL]];
const bells=(list,y,r)=>list.flatMap(([x,z])=>bell(r,y).map(([g,c])=>[at(g,x,z),c]));
const ringOf=(n,R,off=0)=>Array.from({length:n},(_,i)=>[Math.cos(off+i/n*TAU)*R,Math.sin(off+i/n*TAU)*R]);
const roll=(r,y0,y1,n,a,b)=>Array.from({length:n},(_,i)=>[lathe([[r,y0],[r,y1]],Math.ceil(28/n),i/n*TAU,TAU/n),i%2?a:b]);
const sat=(r,y)=>[[box(r*1.1,r*1.5,r*1.1,0,y+r*.75,0),GOLD],[box(r*.5,r*1.3,r*.06,r*.0,y+r*.8,r*.62),BLUE],[cone(r*.1,r*.55,y+r*1.5,y+r*1.9,18),W]];

export function merge(prims){
  const P=[],N=[],C=[];
  for(const [g,c] of prims){const q=g.index?g.toNonIndexed():g;if(!q.attributes.normal)q.computeVertexNormals();P.push(q.attributes.position.array);N.push(q.attributes.normal.array);const k=new T.Color(c),a=new Float32Array(q.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=k.r;a[i+1]=k.g;a[i+2]=k.b}C.push(a)}
  const cat=L=>{const o=new Float32Array(L.reduce((s,a)=>s+a.length,0));let i=0;for(const a of L){o.set(a,i);i+=a.length}return new T.BufferAttribute(o,3)};
  const o=new T.BufferGeometry();o.setAttribute('position',cat(P));o.setAttribute('normal',cat(N));o.setAttribute('color',cat(C));o.computeBoundingBox();return o}

// up: takes a place in the exploded stack, in order from the bottom. out: slides sideways by [x,z] next to the last "up" part.
const up=(prims,tag)=>({prims,tag}),out=(x,z,prims,tag)=>({prims,out:[x,z],tag});
const fairing=(r,y,h,rb,col=W,band)=>[0,1].map(i=>out(i?-r*2.4:r*2.4,0,[[ogive(r,y+h*.45,h*.55,14,i*Math.PI,Math.PI),col],[lathe([[r,y],[r,y+h*.45]],14,i*Math.PI,Math.PI),col],...(rb?[[lathe([[rb,y-.18],[r,y]],14,i*Math.PI,Math.PI),band||col]]:[])]));

const R={
saturn(){const p=[];
  p.push(up([...bells(ringOf(4,.3,.78).concat([[0,0]]),.0,.18),[cone(.5,.505,.02,.12),STEEL]],'f1'));
  p.push(up([[tube(.505,.1,1.5),W],...roll(.508,.35,1.35,8,K,W),[tube(.505,1.5,4.2),W],...roll(.508,2.3,2.62,8,W,K),...around(4,a=>[[turn(plate([[.42,.02],[.86,-.02],[.86,.18],[.5,.75]],.03),a),i4(a)]],.78)],'s1'));
  p.push(up([[capsule(.44,.5,2.2),GREEN],[capsule(.44,2.3,4.05),GREEN],[tube(.446,1.2,1.26),W],[tube(.446,3.1,3.16),W]]));
  p.push(up([...bells(ringOf(4,.27,.78).concat([[0,0]]),4.6,.13),[tube(.505,4.55,4.68),STEEL]],'j2'));
  p.push(up([[tube(.505,4.25,4.42),W],[tube(.505,4.68,6.75),W],...roll(.508,4.72,4.95,8,K,W),[box(.14,.7,.02,0,5.8,.505),RED]]));
  p.push(up([[capsule(.44,4.8,6.7),STEEL],[tube(.445,5.6,5.66),ORANGE]]));
  p.push(up([[lathe([[.505,6.75],[.33,7.25]]),W],...bell(.13,7.28)]));
  p.push(up([[tube(.33,7.25,8.75),W],...roll(.333,7.3,7.6,8,K,W)],'tank'));
  p.push(up([[tube(.335,8.75,8.87),K],...around(12,a=>[[turn(box(.03,.07,.07,.34,8.81,0),a),GOLD]])],'iu'));
  p.push(up([[box(.26,.24,.26,0,9.1,0),GOLD],[box(.2,.16,.2,0,9.3,0),STEEL],...around(4,a=>[[turn(plate([[.1,9.02],[.24,8.88],[.27,8.88],[.13,9.08]],.02),a),GOLD]],.78)]));
  p.push(up([[lathe([[.33,8.87],[.195,9.55]]),W]]));
  p.push(up([[tube(.195,9.55,10.2),STEEL],...around(4,a=>[[turn(box(.02,.3,.09,.2,9.9,0),a),W]]),...bell(.09,9.56)]));
  p.push(up([[lathe([[.195,10.2],[.05,10.52],[0,10.54]]),STEEL],[tube(.197,10.18,10.22),K]],'cm'));
  p.push(up([[cone(.05,.045,10.62,10.95,10),W],[lathe([[.045,10.95],[0,11.1]],10),RED],...around(4,a=>[[turn(box(.012,.16,.012,.06,10.56,0),a),RED]])],'tower'));
  return{name:'Saturn V',h:111,parts:p,flames:[[0,0,.46,3.2]]}},
starship(){const h=(a,l,c)=>[[lathe([[.453,7.3],[.453,11]],16,a,l),c],[ogive(.453,11,1.3,16,a,l),c]];const flap=(y,H,w)=>s=>[[plate([[s*.42,y],[s*(.42+w),y+.08],[s*(.42+w*.8),y+H*.6],[s*.4,y+H]],.05),K]];
  return{name:'Starship',h:123,flames:[[0,0,.42,3.4]],parts:[up(bells([...ringOf(3,.09),...ringOf(10,.22),...ringOf(20,.37)],.1,.055)),up([[tube(.45,.05,6.9),STEEL],...[.8,1.6,2.4,3.2,4,4.8,5.6,6.4].map(y=>[tube(.452,y,y+.02),GREY]),...around(4,a=>[[turn(box(.05,1.2,.1,.46,.7,0),a),GREY]])]),out(1.05,0,around(4,a=>[[turn(box(.26,.05,.24,.58,6.55,0),a),GREY]],.4)),up([[tube(.45,6.9,7.12),K]]),up(bells([...ringOf(3,.12),...ringOf(3,.3,.5)],7.3,.09)),up([...h(-Math.PI/2,Math.PI,STEEL),...h(Math.PI/2,Math.PI,K)]),out(1.3,.2,[...flap(7.4,1.3,.42)(1),...flap(10.7,.8,.3)(1)]),out(-1.3,.2,[...flap(7.4,1.3,.42)(-1),...flap(10.7,.8,.3)(-1)])]}},
falcon(){return{name:'Falcon 9',h:70,flames:[[0,0,.17,2.4]],parts:[up(bells([[0,0],...ringOf(8,.13)],.08,.045)),up([[tube(.185,.05,4.1),W],[tube(.187,.05,.5),K],[box(.05,1.5,.01,0,2.6,.186),BLUE]]),out(.7,0,around(4,a=>[[turn(box(.03,1,.09,.2,.6,0),a),K]],.78)),up([[capsule(.16,.3,2.3),GREEN],[capsule(.16,2.4,3.9),STEEL]]),up([[tube(.186,4.1,4.75),K],...around(4,a=>[[turn(box(.13,.02,.12,.25,4.6,0),a),GREY]],.78)]),up([...bell(.12,4.85)]),up([[tube(.185,4.75,5.7),W]]),up(sat(.17,5.75)),...fairing(.26,5.85,1.2,.185)]}},
glenn(){return{name:'New Glenn',h:98,flames:[[0,0,.33,2.8]],parts:[up(bells([[0,0],...ringOf(6,.22)],.12,.085)),up([[tube(.35,.05,5.6),W],[tube(.352,.05,.7),K],[tube(.352,3.2,3.35),BLUE],...around(2,a=>[[turn(plate([[.33,.7],[.62,.7],[.36,1.9]],.04),a),W]]),...around(4,a=>[[turn(plate([[.33,5],[.58,5.1],[.58,5.3],[.33,5.5]],.03),a),K]],.78)]),up([[capsule(.31,.6,3),BLUE],[capsule(.31,3.1,5.4),STEEL]]),up([[tube(.35,5.6,6),K]]),up(bells([[-.13,0],[.13,0]],6.15,.11)),up([[tube(.35,6,7.6),W]]),up(sat(.28,7.7)),...fairing(.35,7.6,2.2)]}},
sls(){const srb=x=>[[at(tube(.185,.1,4.9),x,0),W],[at(tube(.188,1.2,1.3),x,0),K],[at(tube(.188,3.3,3.4),x,0),K],[at(ogive(.185,4.9,.55),x,0),W],[at(cone(.24,.185,0,.3),x,0),GREY]];
  return{name:'SLS',h:98,flames:[[0,0,.3,1.8],[.62,0,.2,3],[-.62,0,.2,3]],parts:[up(bells(ringOf(4,.2,.78),.12,.12)),up([[tube(.42,.1,6.3),ORANGE],[tube(.422,3.4,3.6),'#94391f'],[ogive(.42,6.3,.3),ORANGE]]),out(1.15,0,srb(.62)),out(-1.15,0,srb(-.62)),up([[capsule(.37,.6,3.2),W],[capsule(.37,3.4,6.2),STEEL]]),up([[lathe([[.42,6.45],[.26,7.4]]),W]]),up([[tube(.25,7.4,8.3),W],[tube(.252,7.6,7.7),ORANGE]]),up([[tube(.22,8.3,8.8),W],...around(4,a=>[[turn(box(.55,.02,.1,.5,8.55,0),a),BLUE]])]),up([[lathe([[.25,8.8],[.07,9.15],[0,9.17]]),STEEL]]),up([[cone(.05,.04,9.2,9.65,10),W],[lathe([[.04,9.65],[0,9.8]],10),W]])]}},
shuttle(){const srb=x=>[[at(tube(.185,.35,4.1),x,0),W],[at(ogive(.185,4.1,.45),x,0),W],[at(cone(.24,.185,.15,.45),x,0),GREY],[at(tube(.188,1.4,1.5),x,0),K]];
  return{name:'Space Shuttle',h:56,flames:[[.55,0,.2,2.8],[-.55,0,.2,2.8],[0,.5,.16,1.4]],parts:[up(bells([[0,.58],[.12,.44],[-.12,.44]],.95,.1)),up([[tube(.42,1.2,4.3),ORANGE],[ogive(.42,4.3,1.25),ORANGE],[lathe([[0,.95],[.3,1.02],[.42,1.2]]),ORANGE]]),out(1.1,0,srb(.55)),out(-1.1,0,srb(-.55)),out(0,1.6,[[at(tube(.24,1.1,3.5),0,.62),W],[at(ogive(.24,3.5,.75),0,.62),W],[at(lathe([[.245,1.1],[.245,3.6]],10,-Math.PI/2-.9,1.8).rotateY(Math.PI),0,.6),K],[plate([[.2,1.05],[1.05,1.05],[1.05,1.3],[.62,2],[.2,3.1]],.05).translate(0,0,.5),W],[plate([[-.2,1.05],[-1.05,1.05],[-1.05,1.3],[-.62,2],[-.2,3.1]],.05).translate(0,0,.5),W],[plate([[0,1.1],[.75,.95],[.75,1.25],[0,2.1]],.04).rotateY(-Math.PI/2).translate(0,0,.8),W],[box(.2,.1,.05,0,3.75,.82),K]])]}},
ariane(){const b=(x,z)=>[[at(tube(.17,.05,1.9),x,z),W],[at(ogive(.17,1.9,.5),x,z),W],[at(tube(.172,.3,.38),x,z),BLUE]];
  return{name:'Ariane 6',h:62,flames:[[0,0,.2,1.4],[.44,0,.17,2.4],[-.44,0,.17,2.4]],parts:[up(bell(.2,.15)),up([[tube(.27,.1,3.5),W],[tube(.272,2.4,2.6),BLUE]]),...[[.44,.0],[-.44,0],[0,.44],[0,-.44]].map(([x,z])=>out(x*2.4,z*2.4,b(x,z))),up([[capsule(.23,.4,3.3),GREEN]]),up(bell(.15,3.75)),up([[tube(.27,3.5,4.3),W]]),up(sat(.2,4.35)),...fairing(.27,4.3,1.9,0)]}},
soyuz(){const b=a=>[[turn(lathe([[.03,1.95],[.13,.5],[.134,.06]],18).rotateZ(.045).translate(.24,0,0),a),GREY],[turn(lathe([[.136,.4],[.138,.06]],18).rotateZ(.045).translate(.24,0,0),a),ORANGE]];
  return{name:'Soyuz',h:46,flames:[[0,0,.3,2]],parts:[up([...bells(ringOf(4,.07),.05,.05)]),up([[lathe([[.105,.05],[.105,1.5],[.147,2.1],[.147,2.75]]),GREY],[tube(.149,2.45,2.6),ORANGE]]),...[0,1,2,3].map(i=>{const a=i*Math.PI/2+.4;return out(Math.cos(a)*.75,Math.sin(a)*.75,b(a))}),up([[tube(.12,2.75,2.88,10),STEEL]]),up([[tube(.133,2.88,3.45),GREY]]),up([[capsule(.1,3.5,3.8),GREEN],[box(.5,.12,.01,0,3.6,0),BLUE]]),...fairing(.15,3.45,.75),up([[cone(.03,.025,4.2,4.5,8),W],[lathe([[.03,4.5],[0,4.6]],8),W]])]}},
lvm(){const b=x=>[[at(tube(.16,.1,2.3),x,0),W],[at(ogive(.16,2.3,.4),x,0),W],[at(tube(.162,.5,.6),x,0),RED],[at(cone(.19,.16,0,.2),x,0),GREY]];
  return{name:'LVM3',h:43,flames:[[.38,0,.18,2.6],[-.38,0,.18,2.6]],parts:[up(bells([[-.09,0],[.09,0]],.35,.08)),up([[tube(.2,.3,2.55),W],[tube(.202,1.5,1.62),RED]]),out(.75,0,b(.38)),out(-.75,0,b(-.38)),up([[capsule(.17,.5,2.4),ORANGE]]),up([[tube(.2,2.55,3.1),W]]),up(sat(.17,3.12)),...fairing(.25,3.25,1.1,.2)]}},
h3(){const b=x=>[[at(tube(.125,.1,1.4),x,0),W],[at(ogive(.125,1.4,.35),x,0),W],[at(cone(.14,.125,0,.18),x,0),GREY]];
  return{name:'H3',h:63,flames:[[0,0,.22,1.8],[.4,0,.13,2.4],[-.4,0,.13,2.4]],parts:[up(bells([[-.12,0],[.12,0]],.15,.1)),up([[tube(.26,.1,3.6),ORANGE],[tube(.262,3.1,3.6),W]]),out(.75,0,b(.4)),out(-.75,0,b(-.4)),up([[capsule(.22,.4,3.4),STEEL]]),up(bell(.12,3.85)),up([[tube(.26,3.6,4.7),ORANGE]]),up(sat(.2,4.75)),...fairing(.26,4.7,1.6)]}},
vulcan(){const b=x=>[[at(tube(.08,.1,1.9),x,.1),W],[at(ogive(.08,1.9,.3),x,.1),W]];
  return{name:'Vulcan',h:62,flames:[[0,0,.24,2.2],[.36,.1,.09,2.2],[-.36,.1,.09,2.2]],parts:[up(bells([[-.12,0],[.12,0]],.15,.11)),up([[tube(.27,.1,3.4),W],...Array.from({length:7},(_,i)=>[lathe([[.273,.1],[.273,1.1+(i%3)*.5]],2,i/7*TAU,TAU/14),RED])]),out(.7,0,b(.36)),out(-.7,0,b(-.36)),up([[capsule(.23,.4,1.8),BLUE],[capsule(.23,1.9,3.3),STEEL]]),up(bells([[-.1,0],[.1,0]],3.65,.08)),up([[tube(.27,3.4,4.5),W]]),up(sat(.2,4.55)),...fairing(.27,4.5,1.65)]}},
march(){const b=(x,z)=>[[at(tube(.168,.05,2.3),x,z),W],[at(ogive(.168,2.3,.55),x,z),W],[at(tube(.17,.3,.4),x,z),BLUE]];
  return{name:'Long March 5',h:57,flames:[[0,0,.2,1.8],[.46,0,.17,2.3],[-.46,0,.17,2.3]],parts:[up(bells([[-.1,0],[.1,0]],.15,.09)),up([[tube(.25,.1,3.3),W],[tube(.252,2.9,3.0),BLUE]]),...[[.46,0],[-.46,0],[0,.46],[0,-.46]].map(([x,z])=>out(x*2.4,z*2.4,b(x,z))),up([[capsule(.21,.4,3.2),GREEN]]),up([[tube(.25,3.3,4.2),W]]),up(sat(.2,4.25)),...fairing(.26,4.2,1.5)]}},
electron(){return{name:'Electron',h:18,flames:[[0,0,.06,1]],parts:[up(bells([[0,0],...ringOf(8,.04)],.03,.016)),up([[tube(.06,.02,1.2),K]]),up([[tube(.061,1.2,1.28),W]]),up([[tube(.06,1.28,1.45),K]]),up(sat(.04,1.45)),...fairing(.06,1.45,.35,0,K)]}}
};
function i4(a){return Math.round(a/1.57)%2?W:K}
const order=['electron','soyuz','lvm','ariane','falcon','glenn','saturn','starship','sls','shuttle','vulcan','h3','march'];
const xs=[-11.4,-10.1,-8.5,-6.75,-5.15,-2.75,0,2.35,4.75,7.0,8.9,10.35,11.9];
export function buildRockets(material){
  const gap=.42;
  return order.map((k,ri)=>{const r=R[k]();let cur=0,base=0;
    const parts=r.parts.map((p,i)=>{const g=merge(p.prims),b=g.boundingBox,c=b.getCenter(new T.Vector3());g.translate(-c.x,-c.y,-c.z);const h=b.max.y-b.min.y;let ex;
      if(p.out)ex=[c.x+p.out[0],base+h/2,c.z+p.out[1]];else{ex=[c.x,cur+h/2,c.z];base=cur;cur+=h+gap}
      const mesh=new T.Mesh(g,material);return{mesh,home:c.clone(),ex,tag:p.tag,i,seed:Math.abs(Math.sin(ri*12.9+i*78.2)*43758.5)%1}});
    return{key:k,name:r.name,h:r.h,x:xs[ri],parts,flames:r.flames,tall:cur-gap}})}
