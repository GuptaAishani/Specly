// The one place the website reads its price from. Change prices in Stripe first, then here.
// DEAL_ON must stay false until Stripe has the $34.99 price and the GUPPY43 code (steps: PRICING.md).
// While it is false the site shows the current $15 plan, which is what Stripe charges today.
export const DEAL_ON=false;
export const DEAL={regular:34.99,code:'GUPPY43',off:43,now:19.99};
export const PLAN=15;
export const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
