# Ending the 3-day trial and turning on the GUPPY75 deal

The site already shows the deal. Checkout stays closed, with nothing charged, until steps 1 to 4 are done.

1. **Stripe, Product catalog:** open the guppyfish (Specly) product and add a price: USD 39.99, recurring, monthly. Copy its ID (starts with `price_`).
2. **Stripe, Coupons:** create a coupon with a **fixed amount: $30.00 USD off**, duration **Forever**. Then turn on **customer-facing coupon codes** and add the code `GUPPY75`. Naming the coupon GUPPY75 is not enough: without the code, checkout says "This promotion code is invalid". 39.99 minus 30.00 is exactly 9.99.
   Do not use a 75% coupon: Stripe would round it to 10.00. 30.00 off 39.99 is 75%.
   "Forever" means each member keeps 9.99 every month. "Once" would jump them to 39.99 in month two.
3. **Supabase, Edge Functions, create-checkout:** replace the code with `supabase/functions/create-checkout/index.ts` from this repo and deploy. This also ends the 3-day trial for new members. Until you deploy it, Stripe still gives new members 3 free days.
4. **Supabase, Edge Functions, Secrets:** set `STRIPE_PRICE_ID` to the ID from step 1.
5. Open Membership with a test account, press checkout, and confirm Stripe shows 9.99 due today. Then remove the code and confirm it shows 39.99.

People already paying $15 or $19.99 stay on that price.

The crossed-out price has to be a real one: checkout must really charge 39.99 without the code. Do not call it a "was" price, because the plan used to be $15.

The page promises "75% off FOREVER". That is only true if the Stripe coupon duration is **Forever**, and if members who joined with the code keep 9.99 even when you raise prices later.

## Other coupon codes

The Membership page accepts any active customer-facing code in Stripe. Nothing on the site needs changing when you add one.
Deploy the latest `supabase/functions/create-checkout/index.ts` so the page can also say how long a discount lasts (once, some months, or forever). Without it, codes still work, and the page shows today's price only.
