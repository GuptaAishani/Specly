// Which tours are free, and whether this visitor is a member. Uses the same check as the rest of Specly.
// To change the free tours, edit this list (ids come from tours-data.js).
export const FREE=['rocket-lab','firefly','vast','relativity','jetzero'];
// Internships are for paid members only. 'trialing' is only people who joined back when there was a free trial.
export const INTERNSHIP_STATUS=['active'];
// Menu: a small lock next to Internships (theme.css draws it), one Membership tab, which members see as My account. Sign in goes away once signed in.
if(typeof document!=='undefined')queueMicrotask(()=>account().then(a=>{document.documentElement.classList.toggle('nolist',!INTERNSHIP_STATUS.includes(a.status));if(a.signedIn)document.querySelectorAll('.topright a[href*="login.html"]').forEach(e=>e.remove());if(['active','trialing'].includes(a.status)){document.querySelectorAll('.topright .mem').forEach(e=>e.textContent='My account');const p=document.querySelector('#start.veil>p');if(p)p.textContent='Every company is open to you.'}}));
let asked;
// {signedIn, status, trialEnd}. Status is '' for a free account.
export const account=()=>asked??=(async()=>{
  const none={signedIn:false,status:'',trialEnd:null};
  try{
    if(!Object.keys(localStorage).some(k=>/^sb-.*-auth-token/.test(k)))return none;
    const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
    const db=createClient('https://mpseexgimmtdfqtirohj.supabase.co','sb_publishable_FrtttA6zw63UzoVoeqs8XQ_21Mkp4oS');
    const {data:{session}}=await db.auth.getSession();if(!session?.user)return none;
    const {data}=await db.from('subscriptions').select('status,trial_end').eq('user_id',session.user.id).maybeSingle();
    return{signedIn:true,status:data?.status||'',trialEnd:data?.trial_end||null};
  }catch(e){console.warn('Could not check the account',e);return none}
})();
export const isMember=async()=>['trialing','active'].includes((await account()).status);
// One free walk-through on each of the other streets (ids come from tours-more.js).
export const FREE_MORE=['rivian','intuitive','intel','nyse'];
export const isFree=id=>FREE.includes(id)||FREE_MORE.includes(id);
export const canWalk=async id=>isFree(id)||await isMember();
