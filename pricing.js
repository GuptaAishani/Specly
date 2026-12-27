// The one place the website reads its price from. Change prices in Stripe first, then here.
// After changing a price, also change every "v=1227b" in commerce.html, commerce.js and compare.js to something new, so browsers drop their old copy.
// Checkout stops with a message if Stripe would charge a different amount (steps: PRICING.md).
export const DEAL_ON=true;
export const DEAL={regular:49.99,code:'GUPPY60',off:60,now:19.99};
export const PLAN=15;
export const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
