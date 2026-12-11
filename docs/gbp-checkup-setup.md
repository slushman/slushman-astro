# Google profile check-up: setup

The free check-up lives at `/google-profile-check-up/`. The page is static; three Cloudflare Pages Functions in `functions/api/checkup/` do the work so the Google API key never reaches the browser:

- `search.ts` suggests businesses as you type (Places Autocomplete, New)
- `details.ts` pulls the public profile plus up to five nearby competitors and scores it (rules in `src/lib/checkup.ts`)
- `lead.ts` sends the form under the results to Go High Level

## 1. Google API key

1. In Google Cloud Console, create (or pick) a project and turn on billing.
2. APIs & Services > Library: enable **Places API (New)**. Nothing else.
3. Credentials > Create credentials > API key. Under API restrictions, restrict it to **Places API (New)**. Leave application restrictions as "None": the key is only used server-side by Cloudflare, so referrer restrictions would block it.
4. APIs & Services > Places API (New) > Quotas: set a daily cap so a bot or a viral day can't run up a bill. Something like 200 requests/day for Place Details and Nearby Search is plenty to start.

Cost, at Google's Dec 2026 prices: each check-up is one Place Details call (Enterprise + Atmosphere SKU, 1,000 free a month, then $25 per 1,000) and one Nearby Search call (Enterprise SKU, 1,000 free a month). Autocomplete suggestions are free because they use session tokens. When autocomplete finds nothing, or someone pastes a Google Maps link, the search falls back to Text Search (Pro SKU, 5,000 free a month). So roughly the first 1,000 check-ups each month cost nothing.

## 2. Cloudflare

Pages project > Settings > Variables and secrets, for both Production and Preview:

- `GOOGLE_PLACES_API_KEY` (secret): the key from step 1
- `GHL_WEBHOOK_URL` (secret): from step 3

Redeploy after adding them. Optional but smart: a Cloudflare rate-limiting rule on `/api/checkup/*` (for example 20 requests per minute per IP).

## 3. Go High Level

1. Automation > Workflows > new workflow with the **Inbound Webhook** trigger. Copy its URL into `GHL_WEBHOOK_URL`.
2. Submit the form once on a preview so GHL sees a sample, then map the fields: `name`, `first_name`, `email`, `phone`, `message`, `business_name`, `maps_url`, `checkup_score`, `checkup_grade`, `checkup_gaps`, `source`, `page`.
3. Add actions: Create/Update Contact, add tag `gbp-checkup`, put `source` in a custom field (so you can see which blog post sent the lead), notify yourself, and start your follow-up.

Until the webhook is set, the form shows an "email me instead" link with the results pre-filled, so no lead is lost.

## Linking to it

- From a blog post: `/google-profile-check-up/?source=post-slug` (the source lands in GHL).
- For outreach: `/google-profile-check-up/?place=GOOGLE_PLACE_ID` runs the check-up for that business as soon as the page opens. The page puts this link in the address bar after every check-up, so you can copy it from there.

## Finding a business

The search includes service-area businesses (no storefront), which Google leaves out unless asked. If a business still won't show up by name, paste its Google Maps link (Share button, or the address bar) into the search box.

## What it can't check

Google's public data doesn't include the owner's description, posts, Q&A, services/products, secondary categories, or owner replies to reviews. The page says so and offers a hand check instead. Google only returns up to 10 photos and 5 reviews, so "10 photos" means "10 or more" and recency is based on the newest of those 5.
