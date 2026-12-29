// Membership page: guppyfish on the throne, next to three popular job apps.
// Prices and features come from each company's own site. Re-check them now and then, and update CHECKED.
import {DEAL_ON,DEAL,PLAN,usd} from './pricing.js?v=1228a';
const CHECKED='December 27, 2026';
const RIVALS=[
  {name:'LinkedIn Premium Career',price:39.99,gives:'Recruiter messages, job insights, courses',src:'https://premium.linkedin.com/careers/career'},
  {name:'Simplify+',price:39.99,gives:'AI resumes, cover letters, auto apply',src:'https://help.simplify.jobs/articles/5623502-whats-included-in-simplify-features-and-pricing'},
  {name:'Huntr Pro',price:40,gives:'AI resumes, cover letters, job tracker',src:'https://huntr.co/pricing'}];
const ROWS=[['Internship list just for aerospace and mechanical',1,0,0,0],['Project ideas matched to each role',1,0,0,0],['45 projects from rocket nozzles to CubeSats, with simulations',1,0,0,0],['Worked solutions with CAD files',1,0,0,0],['Technical interview questions with worked solutions (beta)',1,0,0,0],['3D walk-throughs of 31 aerospace places',1,0,0,0],['Keeps track of your applications',1,1,1,1],['AI help with resumes or profiles',0,1,1,1],['Has a free version',1,1,1,1]];
const yes='<svg viewBox="0 0 24 24" role="img" aria-label="Yes"><circle cx="12" cy="12" r="12" fill="#7a1a31"/><path d="m6.5 12.5 3.6 3.6 7.4-8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',no='<svg viewBox="0 0 24 24" role="img" aria-label="No"><path d="M7 12h10" stroke="#a98d86" stroke-width="3" stroke-linecap="round"/></svg>';
const throne=`<svg class="throne" viewBox="0 0 420 400" aria-hidden="true">
<g class="seat"><path d="M112 330V120c0-62 40-98 98-98s98 36 98 98v210Z" fill="#cf9f55"/><path d="M130 330V124c0-50 32-82 80-82s80 32 80 82v206Z" fill="#7a1a31"/>
<g fill="#5c1024"><circle cx="170" cy="100" r="6"/><circle cx="210" cy="78" r="6"/><circle cx="250" cy="100" r="6"/><circle cx="150" cy="142" r="6"/><circle cx="270" cy="142" r="6"/></g>
<circle cx="112" cy="118" r="15" fill="#e7bd74"/><circle cx="308" cy="118" r="15" fill="#e7bd74"/><path d="m210 0 9 17 18 3-13 13 3 19-17-9-17 9 3-19-13-13 18-3Z" fill="#f3d390"/>
<path d="M74 232c0-14 10-22 24-22h28v120H74Z" fill="#e7bd74"/><path d="M346 232c0-14-10-22-24-22h-28v120h52Z" fill="#e7bd74"/><path d="M86 232c0-7 5-11 12-11h16v98H86Z" fill="#b98439"/><path d="M334 232c0-7-5-11-12-11h-16v98h28Z" fill="#b98439"/></g>
<ellipse cx="210" cy="272" rx="98" ry="25" fill="#a63f4c"/><path d="M112 272h196v48H112Z" fill="#8a2036"/><path d="M112 306h196v14H112Z" fill="#cf9f55"/>
<g class="king"><image href="./guppy.svg" x="98" y="134" width="232" height="142"/><g transform="translate(18 34) rotate(7 252 138)"><g class="crown"><path d="m216 138-8-50 27 24 17-36 17 36 27-24-8 50Z" fill="#f3c55f" stroke="#b98439" stroke-width="3" stroke-linejoin="round"/><circle cx="208" cy="86" r="6" fill="#c4626a"/><circle cx="252" cy="73" r="7" fill="#c4626a"/><circle cx="296" cy="86" r="6" fill="#c4626a"/><path d="M216 138h72" stroke="#b98439" stroke-width="7" stroke-linecap="round"/></g></g></g>
<path d="M60 320h300v26H60Z" fill="#ecd3ae"/><path d="M30 346h360v26H30Z" fill="#dfbf96"/><path d="M0 372h420v28H0Z" fill="#cda878"/><path d="M160 320h100l14 80H146Z" fill="#7a1a31"/></svg>`;
const el=document.querySelector('#compare');let built=false;
const obs=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){el.classList.add('seen');obs.disconnect()}}),{threshold:.2});
// who: 'visitor' is sent to sign up, 'free' to the checkout card above, 'member' does not see this section.
export function compare(who){if(!el)return;el.hidden=who==='member';if(el.hidden)return;
  const now=DEAL_ON?DEAL.now:PLAN,low=Math.min(...RIVALS.map(r=>r.price)),less=usd(+(low-now).toFixed(2));
  const ours=DEAL_ON?`<div class="was"><span>Regular price</span><s>${usd(DEAL.regular)}<svg viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M6 56C60 46 130 24 194 12"/></svg></s><span>a month</span></div><div class="glow"><em>${DEAL.off}% off FOREVER</em><span>Your price</span><strong>${usd(now)}</strong><span>a month with code ${DEAL.code}</span></div>`:`<div class="glow"><span>guppyfish</span><strong>${usd(now)}</strong><span>a month</span></div>`;
  const go=who==='free'?'<a class="button big" href="#account-card">Get full access</a>':`<a class="button big" href="./login.html?mode=signup&next=checkout">${DEAL_ON?`Get ${DEAL.off}% off FOREVER`:'Get full access'}</a>`;
  el.innerHTML=`<div class="court"><div class="rays" aria-hidden="true"></div><h2>${DEAL_ON?`<span>Get ${DEAL.off}% off FOREVER.</span> `:''}Pay less. Build more.</h2><p class="courtlead">${less} less a month than the cheapest of these three${DEAL_ON?' with your code':''}, and you leave with projects to show.</p>
  <div class="ruler">${throne}</div><div class="pricepair">${ours}</div><div class="courtgo">${go}</div>
  <ul class="subjects">${RIVALS.map(r=>`<li><b>${r.name}</b><strong>${usd(r.price)}</strong><span>a month</span><small>${r.gives}</small></li>`).join('')}</ul></div>
  <div class="vswrap" tabindex="0" role="region" aria-label="What each one gives you"><table class="vs"><thead><tr><th scope="col">What you get</th><th scope="col" class="us">guppyfish</th>${RIVALS.map(r=>`<th scope="col">${r.name.replace(' Premium Career','<i> Premium</i>').replace(' Pro','<i> Pro</i>')}</th>`).join('')}</tr></thead><tbody>${ROWS.map(([t,...v])=>`<tr><th scope="row">${t}</th>${v.map((x,i)=>`<td${i?'':' class="us"'}>${x?yes:no}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="vsnote">Month to month US prices before tax, and features listed on each company’s own site (${RIVALS.map(r=>`<a href="${r.src}" target="_blank" rel="noopener">${r.name.split(' ')[0].replace('+','')}</a>`).join(', ')}), checked ${CHECKED}. They cost less per month if you pay for longer: LinkedIn is $19.99 on a yearly plan, Simplify+ about $30 on 3 months, Huntr about $27 on 6 months. guppyfish is not connected to any of them.</p>`;
  if(!built){built=true;obs.observe(el)}}
