// Editable CAD (OpenSCAD) and the shop drawing for the newer projects.
import {materials} from './member-engine.js';
import {kinds} from './kinds.js';
import {route,trussGeo,holes,place,wireD,TF} from './kinds-math.js';
const F=(x,d=2)=>Number(x.toFixed(d)),J=a=>JSON.stringify(a.map(p=>Array.isArray(p)?p.map(x=>F(x)):F(p)));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const foilS=`function th(x, t) = 5*t*(0.2969*sqrt(x) - 0.126*x - 0.3516*x*x + 0.2843*x*x*x - 0.1036*x*x*x*x);
function foil(c, t, m) = concat([for (i = [0:24]) let(x = (1 + cos(i*7.5))/2) [x*c, (4*m*x*(1 - x) + th(x, t))*c]], [for (i = [1:23]) let(x = (1 - cos(i*7.5))/2) [x*c, (4*m*x*(1 - x) - th(x, t))*c]]);
`;
const tube=`module rod(a, b, d) { v = b - a; translate(a) rotate([0, acos(v[2]/norm(v)), atan2(v[1], v[0])]) cylinder(d = d, h = norm(v)); }
`;
const S={
nozzle:(d,q)=>`throat = ${d.throat};      // throat diameter
ratio = ${d.ratio};        // exit area / throat area
wall = ${F(Math.max(d.throat*.08,.4))};

rt = throat/2; re = rt*sqrt(ratio); rc = rt*2.5;
Ln = max((re - rt)*2.985, rt*0.4);
xc = min(Ln*0.9, max(0.1, ((re - rt) - Ln*0.158)/(0.577 - 0.158))); yc = rt + xc*0.577;
Lc = (rc - rt)/tan(38); Lk = rc*2.1;
inside = concat([[-Lc - Lk, rc], [-Lc - rt*0.5, rc]],
  [for (i = [1:10]) let(u = i/10, s = u*u*(3 - 2*u)) [-Lc - rt*0.5 + (Lc + rt*0.5)*u, rc + (rt - rc)*s]],
  [for (i = [1:30]) let(u = i/30) [2*u*(1-u)*xc + u*u*Ln, (1-u)*(1-u)*rt + 2*u*(1-u)*yc + u*u*re]]);
n = len(inside);
rotate_extrude() polygon(concat([for (p = inside) [p[1], -p[0]]], [for (i = [n-1:-1:0]) [inside[i][1] + wall, -inside[i][0]]]));
// flange with bolt holes
translate([0, 0, Lc + Lk]) difference() {
  cylinder(r = rc*1.5, h = rc*0.25);
  translate([0, 0, -1]) cylinder(r = rc, h = rc*0.25 + 2);
  for (a = [0:30:330]) rotate(a) translate([rc*1.27, 0, -1]) cylinder(r = rc*0.08, h = rc*0.25 + 2);
}
`,
tank:d=>`radius = ${d.radius};   // inside
wall = ${d.wall};
length = ${d.length};   // straight part
port = ${F(d.radius*.18)};

module pill(r) hull() for (x = [-length/2, length/2]) translate([x, 0, 0]) sphere(r);
difference() {
  union() {
    pill(radius + wall);
    for (s = [-1, 1]) translate([s*(length/2 + radius), 0, 0]) rotate([0, 90, 0]) cylinder(d = port*2, h = port*2, center = true);
  }
  pill(radius);
  rotate([0, 90, 0]) cylinder(d = port, h = length + radius*4, center = true);
}
`,
injector:(d,q)=>`hole = ${d.hole};
count = ${d.count};
drop_bar = ${d.drop};     // pressure drop, for your notes
manifold = ${d.gap};      // height of the channel behind the plate
plate_r = ${q.plate};
thick = 8;

n1 = count <= 12 ? count : ceil(count*0.64); r1 = count <= 12 ? plate_r*0.68 : plate_r*0.74;
n2 = count - n1; r2 = plate_r*0.42;
difference() {
  cylinder(r = plate_r*1.34, h = thick);
  for (i = [0:n1 - 1]) rotate((i + 0.5)*360/n1) translate([r1, 0, -1]) cylinder(d = hole, h = thick + 2);
  if (n2 > 0) for (i = [0:n2 - 1]) rotate((i + 0.5)*360/n2) translate([r2, 0, -1]) cylinder(d = hole, h = thick + 2);
  for (i = [0:11]) rotate((i + 0.5)*30) translate([plate_r*1.18, 0, -1]) cylinder(d = 4.8, h = thick + 2);
}
// manifold cover, moved to the side so you can print both
translate([plate_r*3, 0, 0]) difference() {
  cylinder(r = plate_r*1.34, h = manifold + 5);
  translate([0, 0, 5]) cylinder(r = plate_r*0.95, h = manifold + 1);
  translate([0, 0, 5 + manifold/2]) rotate([0, 90, 0]) cylinder(d = min(manifold, 10), h = plate_r*2);
  for (i = [0:11]) rotate((i + 0.5)*30) translate([plate_r*1.18, 0, -1]) cylinder(d = 4.8, h = manifold + 8);
}
`,
prop:(d,q)=>`diameter = ${d.diameter};
pitch = ${d.pitch};
blades = ${d.blades};
chord_ratio = ${q.chord};   // blade width / diameter

R = diameter/2;
${foilS}function chord(r) = chord_ratio*2*R*(1.15 - 0.55*r)*min(1, (1 - r)*9 + 0.25);
module slice(r) translate([0, r*R, 0]) rotate([90, 0, 0]) rotate(-atan(pitch/(2*PI*r*R))) translate([-0.32*chord(r), 0, 0]) linear_extrude(0.2, center = true) polygon(foil(chord(r), 0.11, 0.05));
for (b = [0:blades - 1]) rotate(b*360/blades) for (i = [0:23]) hull() { slice(0.12 + 0.88*i/24); slice(0.12 + 0.88*(i + 1)/24); }
difference() { cylinder(r = R*0.13, h = R*0.09, center = true); cylinder(d = ${F(Math.max(5,d.diameter*.02))}, h = R, center = true); }
`,
pipe:(d,q)=>`bore = ${d.bore};
wall = ${d.wall};
bend = ${d.bend};      // radius of every bend
corners = ${J(q.path)};

function unit(v) = v/norm(v);
function arc(a, b, c) = let(u = unit(b - a), w = unit(c - b), t = acos(u*w), k = bend*tan(t/2), p = b - u*k, n = unit(w - u*(u*w)))
  [for (i = [0:12]) p + n*bend + bend*(sin(t*i/12)*u - cos(t*i/12)*n)];
line = concat([corners[0]], [for (i = [1:len(corners) - 2]) each arc(corners[i - 1], corners[i], corners[i + 1])], [corners[len(corners) - 1]]);
module run(d) for (i = [0:len(line) - 2]) hull() { translate(line[i]) sphere(d = d, $fn = 24); translate(line[i + 1]) sphere(d = d, $fn = 24); }
difference() { run(bore + 2*wall); run(bore); }   // slow to render, F5 first
`,
wing:(d,q)=>`${q.mirror?'height':'span'} = ${d.span};
chord = ${d.chord};
taper = ${d.taper};       // tip / root
sweep = ${q.sweep||0};
half = ${q.mirror?'height':'span/2'};

${q.mirror?`module side() hull() {
  linear_extrude(0.1) polygon([[0, 0], [chord*0.35, chord*0.03], [chord*0.9, chord*0.018], [chord, 0], [chord*0.9, -chord*0.018], [chord*0.35, -chord*0.03]]);
  translate([half*tan(sweep), 0, half]) linear_extrude(0.1) scale(taper) polygon([[0, 0], [chord*0.35, chord*0.03], [chord*0.9, chord*0.018], [chord, 0], [chord*0.9, -chord*0.018], [chord*0.35, -chord*0.03]]);
}
side();
// tab that slides into the rocket body
translate([chord*0.1, -1.5, -12]) cube([chord*0.8, 3, 12.1]);
`:`${foilS}module side() linear_extrude(half, scale = taper) polygon(foil(chord, ${q.look==='race'?'0.11, 0.075':'0.12, 0.03'}));
rotate([90, 0, 0]) ${q.look==='race'?'scale([1, -1, 1]) ':''}{ side(); mirror([0, 0, 1]) side(); }
${q.look==='race'?'// end plates\nfor (s = [-1, 1]) translate([-chord*0.1, s*half - 2.5, -chord*0.5]) cube([chord*1.3, 5, chord]);\n':''}`}`,
venturi:(d,q)=>`bore = ${q.bore};
throat = ${d.throat};
inlet = ${d.inlet};      // cone angles, each side
outlet = ${d.outlet};
wall = ${q.kind==='tunnel'?6:F(Math.max(3,q.bore*.09))};
test = throat*${q.test||1};   // straight part

R = bore/2; r = throat/2; a = (R - r)/tan(inlet); b = (R - r)/tan(outlet); e = bore/2;
inside = [[R, -e], [R, 0], [r, a], [r, a + test], [R, a + test + b], [R, a + test + b + e]];
outside = ${q.kind==='tunnel'?'[for (i = [5:-1:0]) inside[i] + [wall, 0]]':'[[R + wall, a + test + b + e], [R + wall, -e]]'};
rotate_extrude() polygon(concat(inside, outside));
for (z = [-e, a + test + b + e - wall*2]) translate([0, 0, z]) difference() {
  cylinder(r = (R + wall)*1.5, h = wall*2);
  translate([0, 0, -1]) cylinder(r = R, h = wall*2 + 2);
  for (t = [22.5:45:360]) rotate(t) translate([(R + wall)*1.26, 0, -1]) cylinder(r = (R + wall)*0.08, h = wall*2 + 2);
}
`,
ring:d=>`bolts = ${d.bolts};
size = ${d.size};         // M size
circle = ${d.circle};     // bolt circle diameter
preload = ${d.preload};   // percent of proof load, for your notes

module flange() difference() {
  cylinder(d = circle + size*3.2, h = size*1.4);
  translate([0, 0, -1]) cylinder(d = circle - size*3.2, h = size*2 + 2);
  for (i = [0:bolts - 1]) rotate(i*360/bolts) translate([circle/2, 0, -1]) cylinder(d = size*1.08, h = size*2 + 2);
}
flange();
translate([0, 0, -size*1.4 - 0.3]) flange();
for (i = [0:bolts - 1]) rotate(i*360/bolts) translate([circle/2, 0, 0]) {
  translate([0, 0, -size*2.1]) cylinder(d = size, h = size*4.2);
  translate([0, 0, size*1.4]) cylinder(d = size*1.72, h = size*0.65, $fn = 6);
  translate([0, 0, -size*2.1]) cylinder(d = size*1.72, h = size*0.7, $fn = 6);
}
`,
layout:(d,q)=>{const m={};q.boxes.forEach((b,i)=>(b.mv||[]).forEach(([k,a])=>m[`${i}_${a}`]=k));return`// Move these numbers to move the parts.
${q.moves.map(([k,l])=>`${k} = ${d[k]};   // ${l}`).join('\n')}

module part(size, at, name, mass) {
  color([0.55, 0.2, 0.25, 0.8]) translate(at) cube(size, center = true);
  echo(str(name, ", ", mass, " kg"));
}
parts = [ // size, middle, name, kg
${q.boxes.map((b,i)=>`  [${J(b.s)}, [${b.at.map((x,a)=>m[`${i}_${a}`]||x).join(', ')}], "${b.n}", ${b.m}],`).join('\n')}
];
for (p = parts) part(p[0], p[1], p[2], p[3]);
function sum(v, i = 0) = i < len(v) ? v[i] + sum(v, i + 1) : v[0]*0;
cg = sum([for (p = parts) p[1]*p[3]])/sum([for (p = parts) p[3]]);
echo(balance_point = cg);
color("gold") translate(cg) sphere(${F((q.bay[0][1]-q.bay[0][0])*.03)});
`},
harness:(d,q)=>`awg = ${d.gauge};
pairs = ${d.runs};
clamp_space = ${d.clamp};
length = ${Math.min(520,q.L*1e3)};   // ${q.L*1e3>520?`first 520 mm of ${q.L*1e3} mm`:'one way, mm'}

core = 0.127*pow(92, (36 - awg)/39);
od = core + 0.6; n = pairs*2;
R = n < 3 ? od*0.52 : od*0.75;
for (i = [0:n - 1]) linear_extrude(length, twist = -300) rotate(i*360/n) translate([R, 0]) circle(d = od);
for (z = [25:clamp_space:length - 25]) translate([0, 0, z]) difference() {
  union() { cylinder(d = R*2 + od + 4, h = 9, center = true); translate([0, -(R + od), 0]) cube([(R + od)*4, 3, 9], center = true); }
  cylinder(d = R*2 + od + 0.4, h = 20, center = true);
}
`,
arm:(d,q)=>`height = ${d.height};    // at the wall
flange = ${d.flange};    // width of the top and bottom edges
web = ${d.web};       // thin middle
reach = ${q.reach};
tip = ${q.tip};
curve = ${q.curve};      // 1 is a straight taper
edge = ${TF};         // thickness of the top and bottom edges
ribs = ${q.ribs};

function h(u) = tip + (height - tip)*pow(1 - u, curve);
function low(u) = ${q.edge==='top'?'height/2 - h(u)':q.edge==='bottom'?'-height/2':'-h(u)/2'};
side = concat([for (i = [0:28]) [reach*i/28, low(i/28)]], [for (i = [28:-1:0]) [reach*i/28, low(i/28) + h(i/28)]]);
module body(w) translate([0, w/2, 0]) rotate([90, 0, 0]) linear_extrude(w) children();
body(web) polygon(side);
body(flange) difference() { polygon(side); offset(delta = -edge) polygon(side); }
for (i = [1:ribs]) let(u = 1 - pow(1 - i/(ribs + 1), 1.12)) translate([u*reach - 1.5, -flange/2, low(u)]) cube([3, flange, h(u)]);
// wall plate and tip boss
fw = max(flange + 26, 40); fh = height + (height < 45 ? 22 : 14); ft = max(4, height*0.09);
difference() {
  translate([-ft, -fw/2, -fh/2]) cube([ft, fw, fh]);
  for (y = [-1, 1], z = [-1, 1]) translate([-ft/2, y*(fw/2 - 7), z*(fh/2 - 7)]) rotate([0, 90, 0]) cylinder(d = 5.4, h = ft*3, center = true);
}
translate([reach, 0, low(1) + tip/2]) rotate([90, 0, 0]) difference() { cylinder(d = tip*1.24, h = flange + 4, center = true); cylinder(d = tip*0.57, h = flange*3, center = true); }
`,
truss:(d,q)=>`span = ${q.span};
depth = ${d.depth};
bays = ${d.bays};
tube = ${d.tube};
wall = ${d.wall};
sides = ${q.sides};
$fn = 16;

s = sides == 3 ? depth/0.866 : depth;
corner = sides == 3 ? [[0, depth*2/3], [s/2, -depth/3], [-s/2, -depth/3]] : [[depth/2, depth/2], [depth/2, -depth/2], [-depth/2, -depth/2], [-depth/2, depth/2]];
function p(i, j) = [span*i/bays, corner[j % sides][0], corner[j % sides][1]];
module bar(a, b) { v = b - a; translate(a) rotate([0, acos(v[2]/norm(v)), atan2(v[1], v[0])]) difference() { cylinder(d = tube, h = norm(v)); translate([0, 0, -1]) cylinder(d = tube - 2*wall, h = norm(v) + 2); } }
for (i = [0:bays], j = [0:sides - 1]) {
  bar(p(i, j), p(i, j + 1));
  translate(p(i, j)) sphere(d = tube*1.55);
  if (i < bays) { bar(p(i, j), p(i + 1, j)); if (i % 2 == 1) bar(p(i, j + 1), p(i + 1, j)); else bar(p(i, j), p(i + 1, j + 1)); }
}
`,
strut:(d,q)=>`tube = ${d.tube};
wall = ${d.wall};
angle = ${d.angle};      // lean from straight up
height = ${q.height};
body = ${q.body};       // hinge distance from the middle

L = height/cos(angle); foot = body + height*tan(angle);
translate([body, 0, height]) rotate([0, 180 - angle, 0]) difference() { cylinder(d = tube, h = L); translate([0, 0, -1]) cylinder(d = tube - 2*wall, h = L + 2); }
translate([body, 0, height]) sphere(d = tube*1.35);
translate([foot, 0, 0]) sphere(d = tube*1.4);
translate([foot, 0, -tube*0.8]) cylinder(d1 = tube*${q.look==='rocket'?4:6.4}, d2 = tube*2, h = tube*0.7);
`,
fins:(d,q)=>`fin_height = ${d.height};
fin = ${d.thick};
count = ${d.count};
base = ${d.base};
L = ${q.L};
${q.look==='radial'?`motor = ${F(q.W/Math.PI)};   // motor outside diameter

difference() {
  union() {
    cylinder(d = motor + 2*base, h = L);
    for (i = [0:count - 1]) rotate(i*360/count) translate([motor/2 + base - 0.2, -fin/2, 0]) cube([fin_height + 0.2, fin, L]);
  }
  translate([0, 0, -1]) cylinder(d = motor, h = L + 2);
}
`:`W = ${q.W};

translate([-L/2, -W/2, -base]) cube([L, W, base]);
${q.look==='pin'?`rows = round(count*W/L);
for (i = [0:count - 1], j = [0:rows - 1]) translate([(i + 0.5)/count*L - L/2 - fin/2, (j + 0.5)/rows*W - W/2 - fin/2, -0.1]) cube([fin, fin, fin_height + 0.1]);`:`for (j = [0:count - 1]) translate([-L/2, -W/2 + j*(W - fin)/(count - 1), -0.1]) cube([L, fin, fin_height + 0.1]);`}
`}`};
export function scadKind(p,d){return`// ${p.title}\n// Made with guppyfish. Open in OpenSCAD (free) and change the numbers. Units are mm.\n${p.mission.type==='truss'?'':'$fn = 96;\n'}${S[p.mission.type](d,p.mission.requirements)}`}
export function drawKind(stage,p,d){const K=kinds[p.mission.type],q=p.mission.requirements,I='#2c0a14',W='#7a1a31',t=(x,y,s,a='middle',c='')=>`<text x="${x}" y="${y}" text-anchor="${a}"${c}>${esc(s)}</text>`,n=x=>x>=100?F(x,0):F(x,1);let b='';
  const hd=(x1,x2,y,s)=>`<path d="M${x1} ${y}H${x2}" class="d" marker-start="url(#a)" marker-end="url(#b)"/><path d="M${x1} ${y-7}V${y+7}M${x2} ${y-7}V${y+7}" class="e"/>${t((x1+x2)/2,y+17,s)}`,vd=(y1,y2,x,s)=>`<path d="M${x} ${y1}V${y2}" class="d" marker-start="url(#a)" marker-end="url(#b)"/><path d="M${x-7} ${y1}H${x+7}M${x-7} ${y2}H${x+7}" class="e"/><text x="${x+15}" y="${(y1+y2)/2}" text-anchor="middle" transform="rotate(90 ${x+15} ${(y1+y2)/2})">${esc(s)}</text>`;
  if(stage){const V=stage.flat(p.mission.type,d,p.mission),k=Math.min(430/V[0].w,Math.min(330/(V[0].h+V[1].h),V[0].h>V[1].h*3?230/V[0].h:9e9)),f2=Math.min(150/V[2].w,150/V[2].h),k2=f2>k*1.6?f2:Math.min(f2,k),x0=40,y1=52,h1=V[0].h*k,w=V[0].w*k,y2=y1+h1+54,im=(v,x,y,s)=>`<image href="${v.url}" x="${x}" y="${y}" width="${v.w*s}" height="${v.h*s}" preserveAspectRatio="none"/>`;
    b=im(V[0],x0,y1,k)+t(x0,y1-14,'Side','start')+hd(x0,x0+w,y1+h1+12,n(V[0].w))+vd(y1,y1+h1,x0+w+14,n(V[0].h))+im(V[1],x0,y2,k)+t(x0,y2-9,'Top','start')+vd(y2,y2+V[1].h*k,x0+w+14,n(V[1].h))+im(V[2],600,52,k2)+t(600,38,k2>k*1.05?`End (${F(k2/k,1)} times bigger)`:k2<k*.95?'End (drawn smaller)':'End','start')}
  const T=[...K.params(q).map(([key,l,,,,u])=>[l,`${F(d[key],2)}${u==='°'?'':' '}${u}`]),...(K.mats?[['Material',materials[d.material].name]]:[])];const y0=250;b+=`<rect x="545" y="${y0}" width="250" height="${T.length*30+4}" class="o"/>`+T.map(([a,c],i)=>`${i?`<path d="M545 ${y0+2+i*30}H795" class="e"/>`:''}${t(555,y0+22+i*30,a.replace(/ \(.*/,''),'start')}${t(787,y0+22+i*30,c,'end',' font-weight="700"')}`).join('');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 540" role="img" aria-label="Dimensioned drawing"><style>text{font:15px Arial,sans-serif;fill:${I}}.o{fill:none;stroke:${I};stroke-width:2}.d{stroke:${W};stroke-width:1.2;fill:none}.e{stroke:${W};stroke-width:.7}</style><defs><marker id="b" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 8 4 0 8Z" fill="${W}"/></marker><marker id="a" viewBox="0 0 8 8" refX="0" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M8 0 0 4 8 8Z" fill="${W}"/></marker></defs><rect x="10" y="10" width="800" height="520" fill="#fffdf8" stroke="${I}" stroke-width="2"/>${b}<path d="M10 484H810M560 484V530M690 484V530" stroke="${I}" stroke-width="1.5"/>${t(24,512,p.title,'start',' font-weight="700"')}${t(574,512,'All sizes in mm','start')}${t(704,512,p.id,'start')}</svg>`}
