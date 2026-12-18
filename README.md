# My Things.com storefront

A lightweight, mobile-friendly storefront connected to the existing Supabase project `jbjepiqxikikazbpgoje`.

## Current features
- Reads active products and market-specific prices from `public.storefront_market_catalog`.
- Market selector for NGN, USD, GBP, GHS, ZAR, AED, CAD and EUR markets.
- Search and a browser-side shopping cart.
- Uses only the Supabase publishable key in browser code. Never add a service-role key here.

## Current limitations
- The catalogue will remain empty until products are approved, activated and given active market prices.
- Checkout is intentionally not enabled. A secure server-side order and payment flow, verified payment-provider configuration, delivery quote checks and fulfillment validation must be completed before accepting money.
- Do not assume Paystack supports every displayed currency.

## Run locally
Open `index.html` through a local static server. No build step is required.

## Deploy
This is a static site and can be deployed from this GitHub repository using a static-site host. Publish directory: repository root. Build command: leave blank.

## Supabase connection
Project URL: https://jbjepiqxikikazbpgoje.supabase.co
The frontend reads only `storefront_market_catalog` through the public Data API. RLS and the view's active-product filters control visibility.
