# Ending the 3-day trial and turning on the GUPPY43 deal

Do these in order. The site keeps showing $15 until step 5.

1. **Stripe, Product catalog:** open the guppyfish (Specly) product and add a price: USD 34.99, recurring, monthly. Copy its ID (starts with `price_`).
2. **Stripe, Coupons:** create a coupon with a **fixed amount: $15.00 USD off**, duration **Forever**. Under it add the customer-facing code `GUPPY43`. 34.99 minus 15.00 is exactly 19.99.
   Do not use a 43% coupon: Stripe would charge 19.94. The page says 43% because 15.00 off 34.99 is 42.9%, rounded.
   "Forever" means each member keeps 19.99 every month. "Once" would jump them to 34.99 in month two.
3. **Supabase, Edge Functions, create-checkout:** replace the code with `supabase/functions/create-checkout/index.ts` from this repo and deploy. This also ends the 3-day trial for new members. Until you deploy it, Stripe still gives new members 3 free days.
4. **Supabase, Edge Functions, Secrets:** set `STRIPE_PRICE_ID` to the ID from step 1.
5. **pricing.js:** change `DEAL_ON` to `true`.
6. Open Membership with a test account, press checkout, and confirm Stripe shows 19.99 due today. Then remove the code and confirm it shows 34.99.

People already paying $15 stay on $15. Do steps 3 to 5 close together, because between them the page and Stripe can disagree.

The crossed-out price has to be a real one: checkout must really charge 34.99 without the code. Do not call it a "was" price, because the plan used to be $15.
