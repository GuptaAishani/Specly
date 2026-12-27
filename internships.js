import './site.js';
import {places} from './tours-data.js';
import {roles,roleFor} from './roles-data.js';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\//.test(u||'')?esc(u):'#';
const LIVE='https://raw.githubusercontent.com/spacejobsnow/Summer2027-Space-Internships/main/data/internships.json';
// Companies the main list may miss. These are the companies' own public job boards.
const BOARDS=[['Zipline','greenhouse','flyzipline'],['Relativity Space','greenhouse','relativity'],['Hermeus','lever','hermeus'],['Skydio','ashby','skydio']];
const BIG=[['Blue Origin','https://blueorigin.wd5.myworkdayjobs.com/en-US/BlueOrigin?q=intern'],['Boeing','https://boeing.wd1.myworkdayjobs.com/en-US/INTERN'],['Northrop Grumman','https://ngc.wd1.myworkdayjobs.com/en-US/Northrop_Grumman_External_Site?q=intern'],['RTX','https://globalhr.wd5.myworkdayjobs.com/en-US/REC_RTX_Ext_Gateway?q=intern'],['GE Aerospace','https://geaerospace.wd5.myworkdayjobs.com/GE_ExternalSite?q=intern']];
const alias={'Varda Space Industries':'varda','United Launch Alliance':'ula','NASA Jet Propulsion Laboratory (JPL)':'nasa-jpl','NASA':'nasa-rockets'};
const placeOf=c=>places.find(p=>p.id===alias[c]||p.name===c);
const STATUS=['Saved','Applied','Interview','Offer','Closed'],KEY='specly-internships-v1';
let mine={};try{mine=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mine))}catch{}$('#minecount').textContent=Object.keys(mine).length||''};
let jobs=[],tab='all',shown=40,pick=null,touched=false,on={us:true,fresh:false,pay:false,early:false,housing:false},updated='';
const idOf=j=>(j.url||'').split('?')[0];
const age=j=>j.posted?Math.floor((Date.now()-new Date(j.posted+'T12:00:00'))/864e5):999;
const ago=j=>{const d=age(j);return d>=999?'':d<=0?'Today':d===1?'Yesterday':d<30?`${d} days ago`:new Date(j.posted+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const tidy=j=>({...j,title:(j.title||'').replace(/^./,c=>c.toUpperCase()),role:roleFor(j),id:idOf(j),notes:j.notes||[],states:j.states||[]});
const initials=c=>{const w=c.replace(/[^A-Za-z0-9 ]/g,'').split(' ').filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:c.slice(0,2)).toUpperCase()};
const termIn=t=>(t.match(/(Spring|Summer|Fall|Winter)\s*(?:\/\s*\w+\s*)?(20\d\d)/i)||[]).slice(1).join(' ')||null;
async function board([company,kind,slug]){
  const get=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject(r.status));let L;
  if(kind==='greenhouse')L=(await get(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`)).jobs.map(j=>({title:j.title,location:j.location?.name,url:j.absolute_url,posted:(j.first_published||j.updated_at||'').slice(0,10)}));
  if(kind==='lever')L=(await get(`https://api.lever.co/v0/postings/${slug}?mode=json`)).map(j=>({title:j.text,location:j.categories?.location,url:j.hostedUrl,posted:j.createdAt?new Date(j.createdAt).toISOString().slice(0,10):''}));
  if(kind==='ashby')L=(await get(`https://api.ashbyhq.com/posting-api/job-board/${slug}`)).jobs.map(j=>({title:j.title,location:j.location,url:j.jobUrl,posted:(j.publishedAt||'').slice(0,10)}));
  return L.filter(j=>/\b(intern|interns|internship|co-?op)\b/i.test(j.title)).map(j=>({...j,company,in_us:!/canada|toronto|uk|london|ghana|rwanda|japan|germany/i.test(j.location||''),states:[...(j.location||'').matchAll(/,\s*([A-Z]{2})\b/g)].map(m=>m[1]),term:termIn(j.title)}));
}
const match=j=>{const q=$('#q').value.trim().toLowerCase();return(!q||q.split(/\s+/).every(w=>`${j.title} ${j.company} ${j.location} ${roles[j.role].name}`.toLowerCase().includes(w)))&&(!$('#field').value||j.role===$('#field').value)&&(!$('#company').value||j.company===$('#company').value)&&(!$('#state').value||j.states.includes($('#state').value))&&(!$('#term').value||j.term===$('#term').value)&&(!on.us||j.in_us)&&(!on.fresh||age(j)<=7)&&(!on.pay||j.pay||j.pay_typical)&&(!on.early||j.notes.includes('freshmen and sophomores'))&&(!on.housing||j.notes.includes('housing'))};
const list=()=>tab==='mine'?Object.values(mine).map(m=>({...m.job,gone:jobs.length>0&&!jobs.some(j=>j.id===m.job.id)})):ranked(jobs.filter(match));
// When searching, roles that match in the title come before ones that only match in the company name.
const ranked=L=>{const q=$('#q').value.trim().toLowerCase();if(!q)return L;const hit=j=>(`${j.title} ${roles[j.role].name}`.toLowerCase().includes(q)?0:1);return[...L].sort((a,b)=>hit(a)-hit(b))};
function row(j){const s=mine[j.id]?.status;return`<button type="button" class="job" data-job="${esc(j.id)}" aria-current="${pick===j.id}"><span class="mark" aria-hidden="true">${esc(initials(j.company))}</span><strong>${esc(j.title)}</strong><span class="when">${s&&tab==='mine'?`<b>${s}</b>`:age(j)<=7?`<span class="new">New</span> ${ago(j)}`:ago(j)}</span><span class="who">${esc(j.company)}</span><span class="meta">${esc([j.location,j.term,j.pay].filter(Boolean).join(' · '))}${j.gone?' · May be closed':''}${s&&tab==='all'?` · ${s}`:''}</span></button>`}
function draw(){const L=list();$('#finder').hidden=tab==='mine';
  $('#jobs').innerHTML=L.length?L.slice(0,shown).map(row).join('')+(L.length>shown?`<div class="more"><button class="button" data-more>Show more (${(L.length-shown).toLocaleString()} left)</button></div>`:''):`<div class="none"><h3>${tab==='mine'?'Nothing saved yet':'No matches'}</h3><p>${tab==='mine'?'Open a role and press Save. You can track it from saved to offer here.':'Try fewer filters or a different word.'}</p>${tab==='mine'?'<button class="button" data-tab="all">Find roles</button>':'<button class="button" data-clear>Clear filters</button>'}</div>`;
  if(tab==='all')$('#summary').textContent=`${L.length.toLocaleString()} open roles from ${new Set(L.map(j=>j.company)).size} employers. List updated ${updated}.`;
  if(!touched||!L.some(j=>j.id===pick))pick=L[0]?.id||null;detail();mark()}
const mark=()=>document.querySelectorAll('.job').forEach(b=>b.setAttribute('aria-current',b.dataset.job===pick));
function detail(){const j=list().find(x=>x.id===pick),d=$('#detail');if(!j){d.innerHTML='';return}const R=roles[j.role],p=placeOf(j.company),m=mine[j.id],link=`./role.html?${new URLSearchParams({r:j.role,...(p?{c:p.id}:{}),t:j.title,at:j.company})}`,fromBoard=!/spacejobs\.now/.test(j.url);
  const facts=[['Where',j.location],['When',j.term||'See posting'],['Pay',j.pay||(j.pay_typical?`About ${j.pay_typical}`:'See posting')],['Posted',ago(j)||'See posting'],['Type of work',R.name],['Good to know',j.notes.map(n=>n==='housing'?'Housing help':n==='freshmen and sophomores'?'Open to freshmen and sophomores':n==='graduate students'?'For graduate students':n).join(', ')]].filter(f=>f[1]);
  d.innerHTML=`<button class="button small closed" data-close style="margin-bottom:16px">Back to list</button><h2>${esc(j.title)}</h2><p class="who">${esc(j.company)}</p><div class="acts2"><a class="button rbf" href="${safe(j.url)}" target="_blank" rel="noopener">${fromBoard?'Apply':'See posting and apply'}</a><button class="button" data-save>${m?'Remove from my list':'Save'}</button></div>
  <dl class="facts">${facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
  <section class="standout"><h3>Projects to stand out for this role</h3><ol>${R.ideas.map(i=>`<li><strong>${i[0]}</strong>${i[1]}</li>`).join('')}</ol><a class="button primary" href="${esc(link)}">Explore projects</a></section>
  ${p?`<p style="margin-top:18px"><a href="./company.html?c=${p.id}"><strong>See inside ${esc(p.name)}</strong></a></p>`:''}
  ${m?`<div class="mine"><label for="status">Where are you with this one?</label><select id="status">${STATUS.map(s=>`<option${s===m.status?' selected':''}>${s}</option>`).join('')}</select><label for="note">Notes</label><textarea id="note" placeholder="Deadline, who you talked to, what to do next">${esc(m.note)}</textarea><p style="font-size:15px">Saved in this browser only.</p></div>`:''}`}
function fill(id,label,opts){const s=$(id),v=s.value;s.innerHTML=`<option value="">${label}</option>`+opts.map(([k,l])=>`<option value="${esc(k)}">${esc(l)}</option>`).join('');s.value=v}
function filters(){const cnt=k=>{const m={};for(const j of jobs)for(const v of[].concat(j[k]??[]))m[v]=(m[v]||0)+1;return m};const f=cnt('role'),c=cnt('company'),s=cnt('states'),t=cnt('term');
  fill('#field','All types of work',Object.entries(roles).filter(([k])=>f[k]).map(([k,r])=>[k,`${r.name} (${f[k]})`]));fill('#company','All companies',Object.entries(c).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,n])=>[k,`${k} (${n})`]));fill('#state','All states',Object.entries(s).sort().map(([k,n])=>[k,`${k} (${n})`]));fill('#term','Any time',Object.entries(t).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k,`${k} (${n})`]));
  $('#chips').innerHTML=[['us','US only'],['fresh','New this week'],['pay','Pay listed'],['early','Freshmen and sophomores'],['housing','Housing help']].map(([k,l])=>`<button type="button" data-chip="${k}" aria-pressed="${on[k]}">${l}</button>`).join('')}
function setJobs(L){const seen=new Set();jobs=L.map(tidy).filter(j=>j.id&&j.title&&!seen.has(j.id)&&seen.add(j.id)).sort((a,b)=>(b.posted||'').localeCompare(a.posted||''));filters();draw()}
const day=s=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-job]')){pick=b.dataset.job;touched=true;detail();mark();$('.jobwrap').classList.add('open');$('#detail').scrollTop=0;if(innerWidth<=900)$('.jobwrap').scrollIntoView()}
  else if(q('[data-close]')){$('.jobwrap').classList.remove('open');[...document.querySelectorAll('.job')].find(x=>x.dataset.job===pick)?.scrollIntoView({block:'center'})}
  else if(q('[data-more]')){shown+=60;const y=$('#jobs').scrollTop;draw();$('#jobs').scrollTop=y}
  else if(b=q('[data-tab]')){tab=b.dataset.tab;shown=40;pick=null;$('.jobwrap').classList.remove('open');document.querySelectorAll('.subtabs [data-tab]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tab===tab));draw()}
  else if(b=q('[data-chip]')){on[b.dataset.chip]=!on[b.dataset.chip];b.setAttribute('aria-pressed',on[b.dataset.chip]);shown=40;draw()}
  else if(q('[data-clear]')){for(const i of['#q','#field','#company','#state','#term'])$(i).value='';for(const k in on)on[k]=false;filters();draw()}
  else if(q('[data-save]')){const j=list().find(x=>x.id===pick);if(!j)return;if(mine[j.id])delete mine[j.id];else mine[j.id]={job:j,status:'Saved',note:'',at:Date.now()};keep();const y=$('#jobs').scrollTop;draw();$('#jobs').scrollTop=y}});
document.addEventListener('input',e=>{if(e.target.id==='q'){shown=40;touched=false;draw()}if(e.target.id==='note'&&mine[pick]){mine[pick].note=e.target.value;keep()}});
document.addEventListener('change',e=>{if(e.target.id==='status'&&mine[pick]){mine[pick].status=e.target.value;keep();const y=$('#jobs').scrollTop;$('#jobs').innerHTML&&draw();$('#jobs').scrollTop=y}else if(e.target.closest('.searchrow select')){shown=40;draw()}});
$('#big').innerHTML=BIG.map(([n,u])=>`<a class="button" href="${u}" target="_blank" rel="noopener">${n}</a>`).join('');keep();
let base=[],extra=[];const show=()=>{const have=new Set(base.map(j=>j.company));setJobs([...base,...extra.filter(j=>!have.has(j.company))])};
try{const s=await fetch('./internships.json').then(r=>r.json());base=s.internships;updated=day(s.updated);show()}catch{$('#summary').textContent='The list did not load. Refresh the page to try again.'}
const want=new URLSearchParams(location.search).get('company');if(want&&jobs.some(j=>j.company===want)){$('#company').value=want;draw()}
// Then swap in today's list, and add the extra company boards. If any of these fail, the saved list stays.
fetch(LIVE).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{if(d.internships?.length>50){base=d.internships;updated=day(d.updated);show()}}).catch(()=>{});
Promise.allSettled(BOARDS.map(board)).then(r=>{extra=r.flatMap(x=>x.status==='fulfilled'?x.value:[]);if(extra.length)show()});
