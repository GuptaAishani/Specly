import Stripe from "npm:stripe@^22";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
const priceId = Deno.env.get("STRIPE_PRICE_ID")!;
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const siteUrl = "https://guppyfishaero.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization") || "";
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json({ error: "Please sign in first." }, 401);

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { data: existing } = await admin
      .from("subscriptions")
      .select("stripe_customer_id,status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing && ["trialing", "active"].includes(existing.status)) {
      return json({ error: "This account already has an active membership." }, 409);
    }

    // A code from the Membership page. Refuse a dead code instead of quietly charging full price.
    const body = await req.json().catch(() => ({}));
    const code = typeof body?.code === "string" ? body.code.trim().toUpperCase().slice(0, 40) : "";
    let promotion: string | undefined;
    let discount: { duration: string; months: number | null } | undefined;
    if (code) {
      const found = await stripe.promotionCodes.list({ code, active: true, limit: 1 });
      promotion = found.data[0]?.id;
      if (!promotion) return json({ error: `The code ${code} is not active. Nothing was charged.` }, 400);
      // How long the discount lasts, so the page can say it before checkout.
      try {
        // deno-lint-ignore no-explicit-any
        const promo = found.data[0] as any;
        let coupon = promo.coupon ?? promo.promotion?.coupon;
        if (typeof coupon === "string") coupon = await stripe.coupons.retrieve(coupon);
        if (coupon?.duration) discount = { duration: coupon.duration, months: coupon.duration_in_months ?? null };
      } catch (e) { console.error("Coupon details", e); }
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: user.id,
      ...(existing?.stripe_customer_id
        ? { customer: existing.stripe_customer_id }
        : { customer_email: user.email || undefined }),
      subscription_data: {
        metadata: { supabase_user_id: user.id },
      },
      metadata: { supabase_user_id: user.id },
      success_url: `${siteUrl}/commerce.html?checkout=success`,
      cancel_url: `${siteUrl}/commerce.html?checkout=cancelled`,
      ...(promotion ? { discounts: [{ promotion_code: promotion }] } : { allow_promotion_codes: true }),
    });

    // The page compares this with the price it shows, and stops if they differ.
    return json({ url: session.url, amount: session.amount_total, discount });
  } catch (error) {
    console.error(error);
    return json({ error: error instanceof Error ? error.message : "Checkout failed." }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
