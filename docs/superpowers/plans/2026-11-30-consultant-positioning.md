# Consultant Positioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the site from a priced menu of 11 services into a consultant's practice: three-step method, one public-priced entry offer ("Local Visibility Plan"), and the bigger services as "what I might recommend" sections with no prices.

**Architecture:** `src/data/offers.ts` stays the single source for offer content and CTAs. Stages gain one optional `entryOffer` (full page, public price) and a list of price-free `recommended` items. Only the entry offer gets a page under `/services/`; retired offer URLs redirect via `astro.config.mjs`. There is no test framework, so a small dist-checking script (`scripts/check-dist.mjs`) is the test: it runs after `yarn build` and asserts on the built HTML.

**Tech Stack:** Astro 5, Tailwind 3, MDX, `@astrojs/sitemap`, yarn. Node scripts for checks.

**Spec:** `docs/superpowers/specs/2026-11-30-consultant-positioning-design.md`

## Global Constraints

- Entry offer name: "Local Visibility Plan". URL: `/services/get-found/local-visibility-plan/`.
- Entry offer price: **$397/mo** ongoing review management, **$397 upfront**. Missed-call text back is included. The upfront fee covers the profile tune-up and going back to the client's past customers to ask for reviews. The free-tune-up-with-12-months deal and the separate $297 text-back price are retired. Recommended commitment stays 3 months.
- Past-customer review requests go only to the client's actual customers, never prospects, and the client supplies the list. No fake reviews, no gating. Say so in the fit and FAQ sections.
- CTAs stay `mailto:`. Site-wide label: "Let's talk". Entry offer page label: "Get started". Each lives in exactly one place in `offers.ts` (`primaryCta`, `entryCta`) so a later swap to a GHL form is a one-line change.
- No public "free audit" button or copy anywhere. No prices for any service except the entry offer.
- Site copy rules: StoryBrand, first-person "I", plain words (blog posts excepted). No invented proof: no customers yet, so no results, testimonials, or numbers.
- Every task ends with `yarn build` succeeding and `yarn check:dist` passing. Do not commit: the branch holds a large uncommitted earlier redesign, so Chris decides when and how to commit.

## Review Focus

- Old URLs (bookmarks, the blog, search results) resolve to the right place: redirects, not 404s. (Task 3)
- Redirected or removed URLs do not appear in the sitemap. (Task 3)
- No retired price ($297, $497, $997, $5,000, $2,297, $3,497, $4,997, $3,999, $197, $1,500, "20% of") appears anywhere in the built site. (Task 1, enforced every task)
- Every internal link in the built site points at a page that exists, including nav, footer, blog, and about. (Task 1, enforced every task)
- Stages with no entry offer (get-chosen, get-them-back) render without errors, and the JSON-LD on each page matches what is visible (entry offer: both $397 prices; FAQ markup equals visible FAQs). (Task 2)

---

### Task 1: Check script and retired-pricing note

**Files:**
- Create: `scripts/check-dist.mjs`
- Create: `docs/retired-offer-pricing.md`
- Modify: `package.json` (add script `"check:dist": "node scripts/check-dist.mjs"`)

**Interfaces:**
- Produces: `yarn check:dist`, exits non-zero and prints each failed assertion. Later tasks add assertions to it.

- [ ] **Step 1: Save the old prices.** Copy every retired price and package from `src/data/offers.ts` into `docs/retired-offer-pricing.md` (offer name, price, setup fee, what was included, minimum) so they can go into private proposals later. Do this before any offer data is removed.
- [ ] **Step 2: Write `scripts/check-dist.mjs`.** It reads `dist/` and checks:
  1. every `href="/…"` internal link in every `dist/**/*.html` resolves to an existing file (`path`, `path/index.html`) or a redirect page;
  2. none of these strings appears in any HTML: `$297`, `$497`, `$997`, `$5,000`, `$2,297`, `$3,497`, `$4,997`, `$3,999`, `$197`, `$1,500`, `20% of`, `Free Google Profile audit`, `free Google profile audit`;
  3. `dist/sitemap-0.xml` contains no URL under `/services/` other than the three stage pages and the entry offer page.
  Print `PASS` and exit 0 only if all pass.
- [ ] **Step 3: Run it against the current site to confirm it fails.** Run: `yarn build && yarn check:dist`. Expected: FAIL on retired prices and old service URLs.

### Task 2: Entry offer, stage pages, nav and footer

**Files:**
- Modify: `src/data/offers.ts`, `src/data/schema.ts`
- Modify: `src/pages/services/[stage]/index.astro`, `src/pages/services/[stage]/[offer].astro`, `src/components/OfferRow.astro`, `src/components/Header.astro`, `src/layouts/BaseLayout.astro` (footer, around lines 55-58)
- Delete: `src/pages/services/get-them-back/loyalty-program.astro`

**Interfaces:**
- Produces, in `offers.ts`:
  - `interface Recommendation { id: string; name: string; description: string }`
  - `interface Offer` (entry only): `id, slug, name, badge?, tagline, teaser, overview, fromPrice: string, upfrontPrice: string, priceDetail: string, includes: string[], minimum: string, goodFit: string[], notFit: string[], faqs: Faq[]`. Remove `tiers`, `launchFee`, `customPage`, `Tier`.
  - `interface Stage { slug, step, name, short, promise, problem, story?, faqs?, entryOffer?: Offer, recommended: Recommendation[] }`. Remove `offers` and per-stage `cta`.
  - `export const stages: Stage[]`; `export const entryOffer: Offer`; `export const entryOfferUrl: string` (`/services/get-found/local-visibility-plan/`); `export const primaryCta`, `export const entryCta` (each `{ label: string; href: string }`, both `mailto:`). Remove `allOffers`.
- Produces, in `schema.ts`: `serviceSchema(offer: Offer, stage: Stage): Json` emits two Offers: `fromPrice` (monthly) and `upfrontPrice` (one-time, named `"{offer.name} setup"`).

- [ ] **Step 1: Run `yarn check:dist` expectation.** Add assertions to the script: `dist/services/get-found/local-visibility-plan/index.html` exists; contains `$397/mo`, `$397`, `Get started`, "customers" consent wording from the Global Constraints, a `"@type":"Service"` JSON-LD block with two `UnitPriceSpecification` prices of 397; no `dist/services/get-chosen/website-design/` or any other retired offer directory; `/services/get-chosen/` and `/services/get-them-back/` contain "Let's talk" (HTML-escaped apostrophe allowed) and no price strings. Run build and check; expected FAIL.
- [ ] **Step 2: Rewrite the data in `offers.ts`.**
  - `entryOffer` content: name, tagline, teaser, StoryBrand overview (problem: customers choose the top three on the map; good business with few reviews; I tune up the profile, ask past customers for reviews right away so Google notices sooner, then keep requesting, replying, and reporting; text back catches missed calls). `includes`: full profile tune-up; review requests to past customers (upfront); ongoing automatic review requests with follow-up; a reply to every review; a weekly reminder to post a photo or update (no posting by me); missed-call text back; monthly report of calls, direction requests, website clicks, new reviews. FAQs: carry over the useful ones from the old Google Business Profile offer (speed of results, forgetting to ask, contract, what is local SEO), update "Do I have to sign a long contract" to the 3-month recommendation, and add past-customer consent and no fake reviews / gating.
  - `recommended`: get-found: Online Advertising, Content Marketing; get-chosen: Website Design, Website Maintenance and Hosting, AI Receptionist and Web Chat; get-them-back: Loyalty Program, Win Back Old Leads. Each `description` is the old `teaser`, with no price. Remove text-back as a separate item.
  - Update stage `faqs` and `story` text that name removed services (get-found FAQ "Which one should I start with?" now points to the Local Visibility Plan).
  - `primaryCta = { label: "Let's talk", href: mailto subject "Let's talk" }`; `entryCta = { label: 'Get started', href: mailto subject 'Get started: Local Visibility Plan' }`.
- [ ] **Step 3: Update `[offer].astro`** so `getStaticPaths` returns only stages that have `entryOffer`. Drop the tier, launch fee, `otherOffers`, and "get a quote" branches. Show both prices ($397/mo ongoing, $397 upfront, with what each covers). Use `entryCta`. Keep breadcrumbs, FAQs, and both schema blocks.
- [ ] **Step 4: Update `schema.ts`** per the Interfaces block. Remove the `tiers` branch.
- [ ] **Step 5: Update the stage page.** Replace "Services in this step" with, in order: the entry offer card (stage 1 only, via `OfferRow` taking `offer` and linking to `entryOfferUrl`, showing both prices), then "What I might recommend" listing each `recommended` item's name and description with no price or link, then a "Let's talk" button using `primaryCta`. Story-block buttons use `primaryCta`. Stages 2 and 3 have no entry card.
- [ ] **Step 6: Update nav and footer.** Header Services dropdown lists the three stages (name and `short`) plus one link to the entry offer. Footer lists the three stages and the entry offer link. Delete the loyalty page file.
- [ ] **Step 7: Verify.** Run: `yarn build && yarn check:dist`. Expected: PASS. Then run `yarn dev` and look at `/services/get-found/`, `/services/get-chosen/`, `/services/get-them-back/`, and the entry page in light and dark mode at phone width.

### Task 3: Redirects, blog and about links

**Files:**
- Modify: `astro.config.mjs` (add `redirects`), `src/content/blog/what-is-local-seo.mdx`, `src/pages/about.astro`, `src/pages/work/index.astro` if needed

**Interfaces:**
- Consumes: `entryOfferUrl`, `primaryCta` from `offers.ts`.

- [ ] **Step 1: Add assertions.** Check that the built site has a redirect page for each old URL: `/services/get-found/google-business-profile` and `/services/get-chosen/missed-call-text-back` point to the entry offer; `/services/get-found/online-advertising`, `/services/get-found/content-marketing`, the four other get-chosen offer URLs, and both get-them-back offer URLs point to their stage page. Also assert the sitemap lists none of them. Run build and check; expected FAIL.
- [ ] **Step 2: Add `redirects`** in `defineConfig` with those exact mappings (no trailing slash on source paths; verify the output names in `dist/`). If the sitemap lists redirected URLs, add a `filter` to `sitemap()` excluding any `/services/` URL that is not a stage page or the entry offer page.
- [ ] **Step 3: Fix copy that points at removed pages.** In the blog post: the three service links go to the entry offer, `/services/get-chosen/`, and `/services/get-found/`; reword the "Google Business Profile and Reviews page" line to the new name; replace the "I will look at your Google Business Profile for free" line (no public free audit) with a "Let's talk" link using `primaryCta.href`. In `about.astro`: update the "Get found / Get chosen / Get them back" list so it no longer promises a loyalty program or "ads and content" as products, and keep the closing button on `primaryCta`.
- [ ] **Step 4: Verify.** Run: `yarn build && yarn check:dist`. Expected: PASS.

### Task 4: Home page

**Files:**
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `primaryCta`, `entryOffer`, `entryOfferUrl`, `stages`.

- [ ] **Step 1: Add assertions.** Home contains "Let's talk", "Local Visibility Plan", links to all three stage pages and the entry offer, and none of: "free audit", "Get your free audit", "Get a Free". Run build and check; expected FAIL.
- [ ] **Step 2: Rework the page** in this order: hero (the problem and the method, "Get found. Get chosen. Get them back.", `primaryCta`); problem section (keep the three pain points); the three steps as the method ("I look at how people find you, choose you, and come back, and I tell you which step to fix first"), built from `stages` so names and links come from data; the entry offer section ("The first step I usually recommend"), with name, teaser, both prices, and a link to `entryOfferUrl`; the Chris section (keep, mention Ask Wentzville); "How working with me starts" (three steps: tell me about your business; I tune up your profile and ask your past customers for reviews; you get a monthly report and I tell you what to fix next). All buttons use `primaryCta`. No invented proof.
- [ ] **Step 3: Verify.** Run: `yarn build && yarn check:dist`. Expected: PASS. Run `yarn dev` and check `/` in light and dark mode at phone width.

### Task 5: Wrap-up

**Files:**
- Modify: `/Users/chriswilcoxson/.claude/projects/-Users-chriswilcoxson-Documents-slushman-astro/memory/feedback_every-offer-gets-its-own-page.md` and `MEMORY.md`

- [ ] **Step 1: Update the memory note** "every offer gets its own page": now only the entry offer has a page; other services are price-free recommendation sections on their stage page. Update its one-line entry in `MEMORY.md`.
- [ ] **Step 2: Final verification.** Run: `yarn build && yarn check:dist`. Expected: PASS. Open each of these in `yarn dev`, in both color schemes at phone width: `/`, the three stage pages, the entry page, `/about/`, the blog post. List anything that looks off.
