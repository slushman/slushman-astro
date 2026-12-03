# Consultant positioning: site rework

Date: 2026-11-30. Status: approved by Chris.

## Intent and why

Slushman Digital currently reads as a menu: 3 stages, 11 services, each with its own page and a public price. Chris wants to be known as the local expert who looks at the whole business and says what to do next, not as "the tech guy" with a list of deliverables. The consultant route has more room for revenue, and it doesn't box him in to selling deliverables.

The first engagement is a small, public-priced entry offer (working name "Local Visibility & Lead Capture"): Google Business Profile management, review requests and replies, and missed-call text back where it fits the customer. Larger work comes out of a roadmap built from what he learns working with the client.

## How clients arrive (first batch)

Chris picks local businesses from his Ask Wentzville directory and reaches out: "You're doing well on Ask Wentzville, but your Google profile doesn't show the same. Can I send you a video?" On a yes he records a Loom (15 to 20 minutes of his time): their Ask Wentzville profile, their Google search results and profile, one free tip, a DIY tool they could buy, then the pitch: "or you don't have to think about it, I handle it." The Loom is the free audit, and it explains what they get when they sign up. The Loom links straight to the client's GoHighLevel (GHL) subaccount: log in, add payment, fill out an intake form about their systems. The site is not in that path. It is the reference page people check before they pay (does this person look real, what exactly is included), so the entry offer page carries the full details: what's included, price, fit, and questions.

## Goals

- The site reads as an expert's practice, not a price list.
- The entry offer is easy to say yes to: clear, small, public price.
- The three-part plan (Get found. Get chosen. Get them back.) stays and becomes Chris's method: diagnose the weakest step first, then recommend the order of work.
- The entry offer page is complete and accurate (price and inclusions match what the Loom promises) before the rest of the rework is finished, because prospects will check it before paying.
- The site publishes soon, so build order favors a shippable site at each step.

## Non-goals

- No new service lines, no new pricing for the larger offers.
- No case studies, testimonials, or results (no customers yet; see below).
- No request form or booking system on this site. CTAs stay `mailto:` for launch. Chris plans to swap the entry offer button for a GHL form later, so keep the CTA href in one place (`offers.ts`) so that swap is a one-line change.

## Anti-goals (failures even if it technically works)

- Still feeling like a menu with better copy.
- Doing unpaid custom work for people who will never buy (the free check is capped at 15 to 20 minutes and is only for hand-picked businesses).
- Any invented proof. Authority comes from what is real: a decade of building sites, Ask Wentzville, the local SEO guide, and the free check itself.
- Pricing the larger engagements so openly that they look like products, or so high that the first customers walk.

## Constraints

- Astro site; offer content lives in `src/data/offers.ts` and renders through `src/pages/services/[stage]/index.astro` and `[offer].astro`. The nav dropdown in `src/components/Header.astro` is built from the same data.
- Existing site rules: StoryBrand copy, first-person "I" voice, plain words (blog posts excepted); no invented proof.
- SEO and structured data (`src/data/schema.ts`) must keep working for every page that stays.

## Approaches considered

- **A. Reframe in place.** Keep 11 pages and public prices; rewrite copy. Fastest, but still a menu.
- **B. Method first, one offer page (chosen).** The home and three stage pages are the main site. Only the entry offer keeps its own page and public price. Other offers become short sections on their stage page with "let's talk" in place of prices.
- **C. Outreach landing page only.** Quick, but leaves the main site contradicting the new story.

Chris chose B. Reason: it is the only option that removes the "list of deliverables" feel. It drops the earlier rule that every offer gets its own page; Chris approved that change in conversation.

## Design

### Pages

| Page | Change |
| --- | --- |
| `/` | Lead with the problem and the method (the three steps), then the entry offer, then Chris. Replace "Get a free Google profile audit" as the main button with a consultant-style call: start a conversation about the business. Keep the free-check path for the first batch (see CTA). |
| `/services/get-found/` | Becomes the home of the entry offer. Shows the featured entry offer card and a short "what I might recommend next" section for online advertising and content marketing (no prices, "let's talk"). |
| `/services/get-found/{entry-offer}/` | Stays. This is the reference page for people checking Chris out (the Loom itself links to GHL). Speaks to "I could do this myself, but I don't want to think about it." Public price. Includes missed-call text back. |
| `/services/get-chosen/` and `/services/get-them-back/` | Stage pages keep their story block. The offer list becomes short "what I might recommend" sections with no prices and a "let's talk" CTA. |
| Individual pages for the other offers | Removed. See redirects. |
| Header nav | Services dropdown lists the three steps only, plus a direct link to the entry offer. |

### Data

- `offers.ts`: mark the entry offer as the only one with a dedicated page and public price. For the other offers, drop `fromPrice`, `priceDetail`, tiers, FAQs, and the other fields that only the removed pages use; keep name, a short description, and who it suits so the stage page can show them. Merge missed-call text back into the entry offer's `includes`. Keep `AI Receptionist` listing "includes missed-call text back" accurate or remove the claim.
- Pricing for the retired pages is not lost. It moves to a private note (`docs/` or Chris's own files) so it can go back in a proposal.

### Positioning copy

- "Method" language: "I look at how people find you, choose you, and come back, and I tell you which step to fix first."
- The entry offer page and the free-check message both include an honest DIY line (there is a tool you can buy and do this yourself) before "or I handle it."

### CTAs

- Entry offer page: "Get started" (mailto for now; later a link to the GHL sign-up form).
- Everywhere else: "Talk to me about your business" (mailto). The free check is by invitation through outreach, so no public "free audit" button. Chris can decide later whether to add an application form.

### Redirects

Removed offer URLs (`/services/get-found/online-advertising/`, `/services/get-found/content-marketing/`, `/services/get-chosen/*`, `/services/get-them-back/*`) redirect to their stage page. If the Loyalty Program hand-built page is still wanted, it can stay as an unlisted page; Chris to decide.

### Memory and rules

Update the saved note "Every offer gets its own page" once this is approved: it no longer applies.

## Open questions for Chris

Decided by Chris:

- **Entry offer price:** $397/mo for ongoing review management, plus $397 upfront. Missed-call text back is included. The upfront fee covers going back to the client's past customers and asking for reviews right away, which builds the profile faster so Google notices it sooner and lifts the rating. The monthly fee keeps the rating and map position active. The 12-month "free tune-up" and the separate $297 text-back price are retired.
- **Loyalty Program page:** removed with the other offer pages.
- **Home hero button:** the free audit is not a public button. Chris wants a shorter label than "Talk to me about your business." Proposed: "Let's talk" everywhere except the entry offer page ("Get started").

Also decided (Chris, 2026-11-30):

- **Name:** "Local Visibility Plan" for now. Chris is flexible and may revisit.
- **CTA label:** "Let's talk" everywhere except the entry offer page ("Get started"), for now.
- **Upfront $397 includes the profile tune-up**, alongside the past-customer review requests.
- **Past-customer consent:** review requests go only to the client's actual customers, never prospects, and the client supplies the list. State this in the fit and FAQ sections, along with no fake reviews and no gating.

Nothing is open. Status: approved.

## Left to the builder

Layout and visual treatment of the stage-page "what I might recommend" sections, exact copy (following the site's StoryBrand and plain-word rules), redirect mechanism, and schema updates. Build order: the entry offer page first, then the stage pages, then the home page, nav, and redirects.

## Update (2026-11-30, after the build): pricing and scope changes

These supersede the earlier price and inclusion decisions above.

- **Price:** $297/mo ongoing, $397 upfront. Pay for the year up front and get two months free with no upfront fee: $2,970 for 12 months ($297 x 10).
- **Missed-call text back is not part of the Local Visibility Plan.** It is a "what I might recommend" entry on Get chosen with no price, and its old URL redirects to `/services/get-chosen/`.
- **Weekly posts and photos are not part of the plan.** Chris does not have the material to post for clients, so the plan includes a weekly reminder to post a photo or update.
- **Get found FAQs** are general (AI recommendations, reviews, timing, website, ads and content). Product-specific FAQs live on the Local Visibility Plan page.
