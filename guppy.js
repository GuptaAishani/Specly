// The mascot: part cargo plane, part guppy. Built facing right (+x). The nose opens like a mouth.
import * as T from './vendor/three.module.min.js';
import {merge,lathe,box,plate} from './rockets.js';
const WINE='#8a1c34',CREAM='#fbf3e4',CAMEL='#cf9f55',ROSE='#c4626a',INK='#2c0a14',SAND='#dfbf96';
const lie=g=>g.rotateZ(-Math.PI/2);
export function makeGuppy(paint){
  const g=new T.Group(),add=(prims,to=g)=>{const m=new T.Mesh(merge(prims),paint);to.add(m);return m},PI=Math.PI;
  const hull=[[.1,-2.05],[.26,-1.75],[.5,-1.35],[.78,-.85],[.99,-.3],[1.08,.25],[1.06,.8],[.98,1.15]];
  const half=(pts,top)=>lie(lathe(pts,18,top?PI:0,PI));
  // after lying down, one half of the turn is the back and the other the belly
  add([[half(hull,true),WINE],[half(hull,false),CREAM]]);
  add([[lie(lathe([[.93,1.14],[.9,.5],[.5,-.6],[0,-.7]],24)),INK]]);
  const jaw=top=>{const p=new T.Group();p.position.set(1.15,top?.5:-.5,0);const pts=[[.98,1.15],[.93,1.4],[.76,1.7],[.45,1.93],[0,2.02]];const m=add([[half(pts,top),top?WINE:CREAM],[half(pts.map(([r,y])=>[r*.94,y-.05]),top),INK]],p);m.position.set(-1.15,top?-.5:.5,0);g.add(p);return p};
  const up=jaw(true),lo=jaw(false);
  const eye=z=>[[new T.SphereGeometry(.3,24,16).scale(1,1,.55).translate(.82,.5,z*.86),'#fffaf0'],[new T.SphereGeometry(.17,20,14).scale(1,1,.5).translate(.88,.5,z*1.0),INK],[new T.SphereGeometry(.06,10,8).translate(.94,.57,z*1.08),'#ffffff']];
  const ports=z=>[0,1,2].map(i=>[new T.SphereGeometry(.1,14,10).scale(1,1,.4).translate(-.65+i*.36,.45,z*(.74+i*.07)),SAND]);
  const cheek=z=>[[new T.SphereGeometry(.14,14,10).scale(1,1,.3).translate(.62,-.3,z*1.0),'#e6a397']];
  add([...eye(1),...eye(-1),...ports(1),...ports(-1),...cheek(1),...cheek(-1),[plate([[-.75,.7],[-.95,1.65],[-.45,1.75],[.25,1.0]],.12),CAMEL]]);
  const wing=z=>{const w=plate([[-.55,0],[.35,0],[.05,1.5],[-.45,1.5]],.12).rotateX(z*PI/2).translate(0,-.35,z*.85);return[[w,ROSE],[lie(lathe([[0,-.45],[.17,-.3],[.2,.2],[.12,.42],[0,.46]],16)).translate(.2,-.35,z*1.65),CAMEL]]};
  add([...wing(1),...wing(-1)]);
  const props=[1,-1].map(z=>{const m=add([0,1,2].map(i=>[box(.05,1.0,.13,0,.25,0).rotateX(i*PI*2/3),INK]));m.position.set(.68,-.35,z*1.65);return m});
  const tail=new T.Group();tail.position.set(-1.95,0,0);add([[plate([[.12,.12],[-.55,.75],[-1.15,1.25],[-.92,.45],[-.86,0],[-.92,-.45],[-1.15,-1.25],[-.55,-.75],[.12,-.12]],.1),ROSE],[plate([[0,.06],[-.8,.5],[-.72,.0],[-.8,-.5],[0,-.06]],.13),WINE]],tail);g.add(tail);
  return{g,open:x=>{up.rotation.z=x*1.05;lo.rotation.z=-x*1.05},tick:t=>{tail.rotation.y=Math.sin(t*7)*.55;props.forEach(p=>p.rotation.x=t*26)}}}
