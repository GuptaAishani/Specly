// First visit: pick your pond. The choice is kept in this browser, and the front page opens on it next time.
const PAGE={mech:'./mechanical.html',bio:'./biomedical.html',elec:'./electrical.html',biz:'./business.html'};
export const keepField=k=>{try{localStorage.setItem('guppy-field',k);localStorage.setItem('guppy-major',k)}catch{}};
export function askField(){return new Promise(done=>{
  const d=document.querySelector('#pond');if(!d?.open)return done();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches,fish=d.querySelector('.pond-fish'),pools=[...d.querySelectorAll('.pool')],tall=()=>matchMedia('(max-aspect-ratio:95/100)').matches;let busy=false;
  // guppy swims to whichever pond you point at
  const swim=p=>{const b=p.getBoundingClientRect(),w=fish.offsetWidth,h=fish.offsetHeight;fish.style.transform=tall()?`translate(${b.left+b.width*.555-w/2}px,${b.top+b.height*.72-h/2}px)`:`translate(${b.left+b.width/2-w/2}px,${b.top+b.height*.60-h/2}px)`};
  let tour=0;const next=()=>{if(!busy)swim(pools[tour++%pools.length])};
  let timer=setTimeout(function f(){next();timer=setTimeout(f,2200)},still?0:900);
  const point=p=>{clearTimeout(timer);swim(p);setTimeout(()=>!busy&&swim(p),520)};
  pools.forEach(p=>{p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!busy)point(p)});p.addEventListener('focus',()=>{if(p.matches(':focus-visible')&&!busy)point(p)})});
  const shut=()=>{d.classList.add('bye');setTimeout(()=>{d.close();d.remove();document.documentElement.classList.remove('asking');done()},still?0:350)};
  function pick(k,p){if(busy)return;busy=true;clearTimeout(timer);keepField(k);
    const leave=()=>PAGE[k]?location.replace(PAGE[k]+location.search):shut();
    if(!p||still)return leave();
    const b=p.getBoundingClientRect(),f=document.createElement('i');f.className='pond-fill';f.style.cssText=`--fill:${getComputedStyle(p).backgroundColor};inset:${b.top}px ${innerWidth-b.right}px ${innerHeight-b.bottom}px ${b.left}px`;d.append(f);d.classList.add('go');f.getBoundingClientRect();f.style.inset='0';f.style.borderRadius='0';
    fish.style.zIndex=4;fish.style.transform=`translate(${innerWidth/2-fish.offsetWidth/2}px,${innerHeight/2-fish.offsetHeight/2}px) scale(1.8)`;setTimeout(()=>{fish.style.transitionDuration='.5s';fish.style.transform=`translate(${innerWidth+240}px,${innerHeight*.4}px) scale(1.8)`},520);setTimeout(leave,860)}
  pools.forEach(p=>p.addEventListener('click',()=>pick(p.dataset.field,p)));
  d.querySelector('.pond-skip').addEventListener('click',()=>pick('all'));d.addEventListener('cancel',e=>{e.preventDefault();pick('all')});
})}
