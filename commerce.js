import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { DEAL_ON, DEAL, PLAN, usd } from "./pricing.js?v=1228a";
import { compare } from "./compare.js?v=1228s";

const SUPABASE_URL = "https://mpseexgimmtdfqtirohj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FrtttA6zw63UzoVoeqs8XQ_21Mkp4oS";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
const $ = (selector) => document.querySelector(selector);
const card = $("#account-card");
const messageBox = $("#account-message");
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function message(text = "", error = false) {
  if (!messageBox) return;
  messageBox.textContent = text;
  messageBox.classList.toggle("error", error);
}
function setBusy(isBusy) { if (card) card.setAttribute("aria-busy", String(isBusy)); }
function formatDate(value){
  if(!value)return '';
  try{return new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}catch{return value}
}

async function getSubscription(userId){
  const { data, error } = await supabase.from('subscriptions').select('*').eq('user_id',userId).maybeSingle();
  if(error) throw error;
  return data;
}

let code = DEAL_ON ? DEAL.code : '';
// Any other active Stripe code: {code, now, plan} as Stripe answered. plan says how long the discount lasts, when the server tells us.
let other = null;
const price = () => !DEAL_ON ? PLAN : other ? other.now : code ? DEAL.now : DEAL.regular;
const lasts = () => { const d=other?.plan; return !other||d?.duration==='forever'?'forever':d?.duration==='repeating'&&d.months?d.months:d?.duration==='once'?1:0 };
function lastsNote(){const n=lasts(),full=usd(DEAL.regular);return n==='forever'?'You keep this price every month while you stay a member.':n===1?`For your first month, then ${full} a month.`:n?`For ${n} months, then ${full} a month.`:`This is what you pay today. Checkout shows the price for later months, never more than ${full}.`}
function termsText(){const n=lasts(),now=`US${usd(price())}`,full=`US${usd(DEAL.regular)}`,end='I can cancel anytime.';return n==='forever'?`I authorize ${now}/month plus applicable tax starting today, automatically renewed until I cancel. ${end}`:n===1?`I authorize ${now} plus applicable tax today, then ${full}/month plus applicable tax, automatically renewed until I cancel. ${end}`:n?`I authorize ${now}/month plus applicable tax for ${n} months starting today, then ${full}/month plus applicable tax, automatically renewed until I cancel. ${end}`:`I authorize ${now} plus applicable tax today, then the monthly price shown at checkout, up to ${full}/month plus applicable tax, automatically renewed until I cancel. ${end}`}
async function askCheckout(c){
  const {data:{session},error}=await supabase.auth.getSession();
  if(error)throw error;if(!session)throw Error('Your sign-in expired. Please sign in again.');
  const {data,error:fnError}=await supabase.functions.invoke('create-checkout',{body:{accepted:true,...(c?{code:c}:{})}});
  if(fnError)throw Error((await fnError.context?.json?.().catch(()=>null))?.error||fnError.message);if(!data?.url)throw Error(data?.error||'Stripe did not return a checkout URL.');
  return data;
}
async function applyCode(v,user,returning){
  if(!v){message('Type a code first.',true);return}
  if(v===DEAL.code){code=v;other=null;message('');renderCheckout(user,returning);return}
  const b=$('#code-form button'),f=$('#code');b.disabled=f.disabled=true;message(`Checking ${v}…`);
  try{const d=await askCheckout(v),now=d.amount/100;if(!Number.isFinite(now)||now>=DEAL.regular)throw Error(`${v} does not lower this price.`);code=v;other={code:v,now,plan:d.discount||null};message(`${v} is applied.`);renderCheckout(user,returning)}
  catch(e){console.error(e);message(/is not active/i.test(e.message)?`${v} is not an active code. Check the spelling and try again.`:/inactive|No such price/i.test(e.message)?'Checkout is being updated. Please try again later.':e.message||'We could not check that code. Please try again.',true);b.disabled=f.disabled=false;f.focus()}
}

function renderSignedOut() {
  compare('visitor');
  card.innerHTML = `
    <img class="card-fish" src="./guppy.svg" alt="" width="150" height="92">
    <h2>Make a free account first.</h2>
    <p>No card, no payment. You get five company tours and three practice projects right away. Full access is ${usd(price())} a month${DEAL_ON?` with code ${DEAL.code}`:''} when you want it.</p>
    <div class="actions">
      <a class="button primary" href="./login.html?mode=signup&next=checkout">Create my free account</a>
      <a class="button ghost" href="./login.html?next=account">Sign in</a>
    </div>
    <small>Used the old email-link sign in? On the sign in page, choose <strong>Forgot password</strong> once to create a password for that same account.</small>`;
  setBusy(false);
}

// The price tag. Without the code, checkout really does charge the regular price.
const cross = `<svg class="cross" viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M8 58C60 44 130 22 193 9"/><path pathLength="1" d="M10 13C70 26 132 45 190 61"/></svg>`;
function tag() {
  if (!DEAL_ON) return `<div class="pricetag"><p class="nowprice"><strong>${usd(PLAN)}</strong> a month</p><p class="pricenote">US dollars, plus tax.</p></div>`;
  if (other) return `<div class="pricetag on"><p class="regular"><span>Regular price</span> <s>${usd(DEAL.regular)}${cross}</s></p><p class="nowprice"><strong>${usd(other.now)}</strong> ${lasts()&&lasts()!==1?'a month':'today'}</p><p class="codeline"><b>${esc(other.code)}</b> is applied <button type="button" id="drop-code">Use a different code</button></p><p class="pricenote">${lastsNote()} US dollars, plus tax.</p></div>`;
  return code
    ? `<div class="pricetag on"><p class="offtag">${DEAL.off}% off FOREVER</p><p class="regular"><span>Regular price</span> <s>${usd(DEAL.regular)}${cross}</s></p><p class="nowprice"><strong>${usd(DEAL.now)}</strong> a month</p><p class="codeline"><b>${DEAL.code}</b> is applied <button type="button" id="drop-code">Use a different code</button></p><p class="pricenote">You keep this price every month while you stay a member. US dollars, plus tax.</p></div>`
    : `<div class="pricetag"><p class="nowprice"><strong>${usd(DEAL.regular)}</strong> a month</p><form id="code-form"><label for="code">Have a code? ${DEAL.code} gets you ${DEAL.off}% off.</label><div><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="Your code"><button class="button" type="submit">Apply</button></div></form><p class="pricenote">US dollars, plus tax.</p></div>`;
}

function renderCheckout(user, returning=false) {
  compare('free');
  const terms=termsText();
  card.innerHTML = `
    <h2>${returning?'Come back to full access.':'Open everything.'}</h2>
    ${tag()}
    <form id="checkout-form">
      <label class="consent-label"><input name="accepted" type="checkbox" required><span>${terms} I also agree to the <a href="./terms.html" target="_blank" rel="noopener">Terms</a> and acknowledge the <a href="./privacy.html" target="_blank" rel="noopener">Privacy Policy</a> and <a href="./refund.html" target="_blank" rel="noopener">Refund &amp; Cancellation Policy</a>.</span></label>
      <button class="button primary" type="submit">Continue to secure checkout</button>
    </form>
    <small>Stripe collects your payment details. guppyfish never sees your full card number.</small>
    <p class="signedas">Signed in as <strong>${esc(user.email || "")}</strong></p>
    <div class="actions"><a class="textbutton" href="./login.html?mode=set-password&next=account">Change password</a><button class="textbutton" id="signout-button" type="button">Sign out</button></div>`;
  setBusy(false);
  $("#checkout-form")?.addEventListener("submit", handleCheckout);
  $("#signout-button")?.addEventListener("click", handleSignOut);
  $("#drop-code")?.addEventListener("click",()=>{code='';other=null;message('');renderCheckout(user,returning);$('#code')?.focus()});
  $("#code-form")?.addEventListener("submit",e=>{e.preventDefault();applyCode($('#code').value.trim().toUpperCase(),user,returning)});
}

function renderMember(user, subscription){
  compare('member');
  const trialing=subscription.status==='trialing';
  const end=trialing?subscription.trial_end:subscription.current_period_end;
  card.innerHTML=`
    <h2>Your membership is active.</h2>
    <p>Signed in as <strong>${esc(user.email||'')}</strong>.</p>
    ${end?`<p>${trialing?'Your first payment is on':'Your current month ends'} <strong>${esc(formatDate(end))}</strong>${subscription.cancel_at_period_end?' · cancellation scheduled':''}.</p>`:''}
    <p class="returning-member-note">You can close guppyfish and come back anytime. This browser keeps your session when possible; if you are signed out later, use this same email to regain access.</p>
    <div class="actions">
      <a class="button primary" href="./projects.html">Open my projects</a>
      <button class="button ghost" id="portal-button" type="button">Manage billing</button>
      <a class="button ghost" href="./login.html?mode=set-password&next=account">Sign-in settings</a>
      <button class="textbutton" id="signout-button" type="button">Sign out</button>
    </div>`;
  setBusy(false);
  $("#portal-button")?.addEventListener("click",handlePortal);
  $("#signout-button")?.addEventListener("click",handleSignOut);
}


async function handleCheckout(event){
  event.preventDefault();
  const form=event.currentTarget,button=form.querySelector('button');
  if(new FormData(form).get('accepted')!=='on'){message('Please accept the subscription terms before continuing.',true);return}
  button.disabled=true;message('Opening secure Stripe Checkout…');
  try{
    const data=await askCheckout(code);
    const due=Math.round(price()*100);
    if(data.amount!==due){console.error('Price mismatch. Page:',due,'Stripe:',data.amount,'See PRICING.md');throw Error('Checkout is being updated, so we stopped before payment. Nothing was charged. Please try again later.')}
    location.assign(data.url);
  }catch(error){console.error(error);message(/price specified is inactive|No such price/i.test(error.message)?'Checkout is being updated. Nothing was charged. Please try again later.':error.message||'Could not open Stripe Checkout.',true);button.disabled=false}
}

async function handlePortal(){
  const button=$("#portal-button");if(button)button.disabled=true;message('Opening Stripe billing…');
  try{
    const {data,error}=await supabase.functions.invoke('create-portal',{body:{}});
    if(error)throw error;if(!data?.url)throw Error(data?.error||'Billing portal did not return a URL.');
    location.assign(data.url);
  }catch(error){console.error(error);message(error.message||'Could not open billing.',true);if(button)button.disabled=false}
}

async function handleSignOut(){
  message('Signing out…');
  const {error}=await supabase.auth.signOut();
  if(error){message(error.message||'Could not sign out.',true);return}
  location.assign('./login.html');
}

async function waitForSubscription(userId, attempts=10){
  for(let i=0;i<attempts;i++){
    const sub=await getSubscription(userId);
    if(sub && ['trialing','active'].includes(sub.status))return sub;
    await new Promise(r=>setTimeout(r,1000));
  }
  return getSubscription(userId);
}

async function boot(){
  setBusy(true);
  try{
    const {data:{session},error}=await supabase.auth.getSession();if(error)throw error;
    const state=new URLSearchParams(location.search).get('checkout');
    if(!session?.user){renderSignedOut();if(state)history.replaceState({},'',location.pathname);return}

    let subscription;
    if(state==='success'){
      message('Checkout complete. Activating your membership…');
      subscription=await waitForSubscription(session.user.id);
      history.replaceState({},'',location.pathname);
    }else subscription=await getSubscription(session.user.id);

    if(subscription && ['trialing','active'].includes(subscription.status)){
      renderMember(session.user,subscription);
      message(state==='success'?'Membership activated.':'');
    }else{
      renderCheckout(session.user,Boolean(subscription));
      if(state==='cancelled'||state==='canceled')message('Checkout was canceled. No new subscription was completed.');
      else if(state==='success')message('Stripe completed checkout, but membership sync is still processing. Refresh in a few seconds if it does not appear.',true);
    }
  }catch(error){console.error(error);card.innerHTML='<h2>We couldn’t connect.</h2><p>Refresh this page and try again. No billing changes were made.</p>';setBusy(false);message(error.message||'Could not connect to Supabase.',true)}
}

supabase.auth.onAuthStateChange((_event,session)=>{if(!session?.user)renderSignedOut()});
boot();
