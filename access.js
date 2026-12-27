// Which tours are free, and whether this visitor is a member. Uses the same check as the rest of Specly.
// To change the free tours, edit this list (ids come from tours-data.js).
export const FREE=['rocket-lab','firefly','vast','relativity','jetzero'];
let asked;
export const isMember=()=>asked??=(async()=>{
  try{
    if(!Object.keys(localStorage).some(k=>/^sb-.*-auth-token/.test(k)))return false;
    const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
    const db=createClient('https://mpseexgimmtdfqtirohj.supabase.co','sb_publishable_FrtttA6zw63UzoVoeqs8XQ_21Mkp4oS');
    const {data:{session}}=await db.auth.getSession();if(!session?.user)return false;
    const {data}=await db.from('subscriptions').select('status').eq('user_id',session.user.id).in('status',['trialing','active']).maybeSingle();
    return Boolean(data);
  }catch(e){console.warn('Could not check membership',e);return false}
})();
export const canWalk=async id=>FREE.includes(id)||await isMember();
