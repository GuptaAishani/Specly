import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mpseexgimmtdfqtirohj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FrtttA6zw63UzoVoeqs8XQ_21Mkp4oS";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

async function memberStatus(userId){
  const { data, error } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('user_id', userId)
    .in('status', ['trialing','active'])
    .maybeSingle();
  if(error) throw error;
  return data?.status || '';
}

try {
  const { data:{ session }, error } = await supabase.auth.getSession();
  if(error) throw error;

  if(!session?.user){
    await import('./explore.js');
  } else if(globalThis.SPECLY_STATUS = await memberStatus(session.user.id)){
    globalThis.SPECLY_COMMERCIAL = true;
    globalThis.SPECLY_USER_ID = session.user.id;
    globalThis.SPECLY_USER_EMAIL = session.user.email || "";
    globalThis.SPECLY_SUPABASE = supabase;
    globalThis.SPECLY_OPENED = session.user.user_metadata?.solutions_opened || [];
    await import('./app.js');
  } else {
    globalThis.SPECLY_USER_ID = session.user.id;
    await import('./explore.js');
  }
} catch (error) {
  console.error(error);
  document.querySelector('#app').innerHTML = '<main style="max-width:640px;margin:10vh auto;padding:24px"><h1>Let’s reconnect.</h1><p>We couldn’t check your account. Refresh the page or open Account &amp; billing.</p><a href="./commerce.html">Account &amp; billing</a></main>';
}
