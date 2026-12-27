// Which tours are free, and whether this visitor is a member. Uses the same check as the rest of Specly.
// To change the free tours, edit this list (ids come from tours-data.js).
export const FREE=['rocket-lab','firefly','vast','relativity','jetzero'];
// How many worked solutions someone can open during the 3 free days. Paid members get all 45.
export const TRIAL_SOLUTIONS=3;
// Internships are for paid members only. To let people in during the 3 free days too, change this to ['active','trialing'].
export const INTERNSHIP_STATUS=['active'];
// Menu: a small lock next to Internships (theme.css draws it), and My account once signed in.
if(typeof document!=='undefined')queueMicrotask(()=>account().then(a=>{document.documentElement.classList.toggle('nolist',!INTERNSHIP_STATUS.includes(a.status));if(a.signedIn)document.querySelectorAll('.topright a[href*="login.html"]').forEach(e=>{e.textContent='My account';e.href='./commerce.html'});if(['active','trialing'].includes(a.status))document.querySelectorAll('.topright a.button').forEach(e=>e.remove())}));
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
export const canWalk=async id=>FREE.includes(id)||await isMember();
