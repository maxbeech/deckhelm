## 2026-12-25: Sentry filters

- Scanner errors are now filtered by the shared rule (`lib/sentry-probe-noise.ts`). Before, any error on a request carrying the middleware exploit header or a made-up `Next-Action` id was dropped, so anybody could hide a fault by sending one. Now only Next.js's own refusals are dropped, on a page render or action, with no code of ours on top.

## 2026-12-25: Sentry fixes (DECKHELM_WEB-4, 6, 7)

- **Lead form.** A typo in the email (`a@b`) is now stopped by the input itself, and 4xx refusals are shown to the visitor without being sent to Sentry. 5xx failures still are.
- **removeChild on blog pages.** Raised only by the SEBot audit crawler, which strips elements from the page before React finishes with it. Errors raised by software we do not ship are no longer filed (`lib/sentry-client-noise.ts`, shared with the other products).

## 2026-12-09: Content lifecycle pass (footing refresh, duplicate guide redirect)

- **Footing guide refresh.** `deck-footing-size-and-depth` now states the code floor (12 inches below undisturbed ground, IRC R403.1.4) and that the real depth is the local frost depth in Table R301.2(1). It cites the Lake County (Indiana) and LaSalle County (Illinois) deck guides and the Easton (Maryland) 2021 IRC deck packet. The unsourced CPSC injury statistic is removed. The visible date moves to 2026-12-09 because the change is substantive. Note: the 2024 IRC text itself was not retrieved; confirm wording against the adopted edition.
- **Duplicate guide.** `/blog/wood-vs-composite-decking` (404, no source file) now 301s to `/blog/composite-decking-vs-wood-cost`. Added to `next.config.ts` and covered in `test/seo.test.mts`.


## 2026-12-10

- Sentry logs quota: the console integration now forwards only `warn` and `error` to Sentry logs. `log` and `info` lines stay in the host logs. The previous setting sent every console line, which used up the shared monthly logs allowance.

## 2026-12-05 · Runtime updates

- Update Next.js and Sentry to releases containing the applicable security fixes.

## 2026-12-05

- Put the free print summary and the priced permit PDF together on the calculator result. Show the design limitation when the result falls outside the calculator's tables.

## 2026-11-06: Exclude seeded calculator examples from value delivery

- Require a real input change and a valid computed result for `calculator_result_viewed`, including cost-material edits.
- Cover default examples, invalid custom designs, valid results, repeated edits and result changes with the same joist size.

# Changelog

## 2026-11-19: Joist span calculator refresh (guides, code caveat)

- **Guide links.** The joist span calculator now links to three guides that explain its numbers: how far a joist spans, 2x8 vs 2x10, and 12/16/24 inch spacing. Calculators can list guides through an optional `guides` field, rendered by `app/calculators/[slug]/page.tsx`.
- **Code caveat.** Notes say the tables are the 2018/2021 IRC and AWC DCA6 values and that local amendments can be stricter.
- **Test.** `test/calculator-guides.test.mts` (added to `npm test`) fails if a calculator links to a guide slug that does not exist.
- **Not changed.** The deck footing calculator stays as a separate tool page. It is linked from several guides and is not a duplicate of `deck-footing-size-and-depth`.

## 2026-11-10: Content lifecycle pass (railing kits guide, pricing metadata)

- **Railing kits guide.** Replaced the undated "CPSC estimates around 6,000 a year" line with the source it comes from: a CPSC-based analysis of 2003 to 2007 emergency room data, labelled as a historical benchmark. Rewrote the meta description to name the five kit categories and the IRC 36-inch and 4-inch sphere rules.
- **Publish date unchanged.** `test/blog-content.test.mts` pins the post list and the schema has no "updated" field, so the date stays as it was.
- **Pricing metadata.** Title and description now state the $29 one-time plan and what it includes (framing plan, footing and stair schedules, material list, permit packet), matching the page's own headline.
- **Not changed.** Oregon and Minnesota state pages (shared template, `noindex` by design) and the bare-host Nevada redirect (already 308 to www).

## 2026-11-06: active return measurement

- Record first measured visits and intentional returns using the shared three-hour, seven-day browser contract.
- Preserve the product analytics boundary and add regression tests for passive tabs, continuous sessions, consent and storage errors.

## 2026-11-04: Refresh pressure-treated lumber price post

- **Premise corrected.** The post said framing lumber was climbing (July 2026 NAHB figures). The latest NAHB framing lumber reading (Madison's Lumber Price Index, 30 Oct 2026, published 2 Nov) is $459.10 per 1,000 board feet: down 7.2% week over week, 9.4% month over month, 4.4% year over year. Rewritten around that reading, with the futures figure ($520.00) and the preliminary duty rates (combined 25.9%, down from 35.2%, not final; 10% Section 232 tariff keeps the total at 35.9%), all as stated on the NAHB page.
- **Removed.** The unsourced "licensed-contractor reviewers" quote; replaced with a verbatim NAHB sentence attributed to NAHB.
- **Not changed.** Publish date (2026-09-30) stays: `test/blog-content.test.mts` pins the expansion-batch window, and there is no separate "updated" field in the post schema. A visible "updated" date needs a schema change and is not part of this refresh.
- **Tests.** `npm test` (11 files) passes; `tsc --noEmit`, eslint on `lib/posts.ts` and `npm run build` pass.

## 2026-10-27: Refresh joist hanger and 2x8 vs 2x10 guides

- **Joist hangers guide.** Added the IRC R317.3 connector coating and fastener rules (G185 minimum, hot-dipped galvanized, stainless, silicon bronze or copper), Simpson ZMAX guidance for treated lumber, and tightened the galvanising bullet.
- **2x8 vs 2x10 guide.** Removed the unverifiable "2026 tariffs" and July-2026 NAHB figures (the post was dated June, so it cited data it could not have had); points readers to the NAHB index for the live trend. Corrected the door-threshold claim: the IRC limit is R311.3.2 (7-3/4 in. below the threshold), not "about an inch". The publish date stays as it was: the blog content test pins it, and this run did not change the frontmatter schema.
- **Not changed.** Span figures were already checked against the IRC table and are unchanged. Publish dates and frontmatter are unchanged.
- **Tests.** `test/blog-content.test.mts` passes unchanged.

## 2026-10-25: Keep scanner probes out of Sentry

- **Root cause.** Crawlers and scanners POST to any URL with `Accept: text/x-component`, a made-up `Next-Action` id (`cachefn`) and the `X-Middleware-Subrequest` exploit header. The app already refused them, but Next logged "Invariant: Expected RSC response, got text/plain" for the refusal and `onRequestError` reported it.
- **Sentry filter.** `lib/sentry-noise.ts` drops those events in `beforeSend` (via `sharedSentryOptions`) before they are scrubbed or sent. It matches the exploit header, a `Next-Action` id that is not a real hash, and "Failed to find Server Action" from a request with no real action id. A real id with that error (a genuine deploy-skew client) still reports.
- **Proxy.** This app has no proxy or middleware, and Next 16 ignores the header, so nothing else was needed. Header logic lives in `lib/scanner-probe.ts`.
- **Injected bridge rejection.** "Object Not Found Matching Id:N, MethodName:update, ParamCount:4", a promise rejection from a native bridge some in-app browsers inject, is dropped in the same filter. No frame of ours is involved.
- **Tests.** `test/sentry-noise.test.ts` (added to the `test` script).

## 2026-10-20: Content refresh (joist span, weight)

- **Joist span guide.** Added a sourced note on where the Southern Pine No.2 span figures come from (load basis, wet-service factor), cross-checked against two published charts, and a warning that older code printings list longer spans.
- **Deck weight guide.** Replaced the unsourced "6,000 injured a year, 15-20% hospitalised" CPSC claim with the AP analysis of CPSC emergency-room data (about 6,500 injuries, 2003 to 2015), and removed the unsupported claim that most collapses trace to ageing connections.
- **Deferred.** Beam span table (R507.5, guide and calculator) and the state page template are unchanged pending verification and a policy decision.

## 2026-10-19: llms.txt

- **New `public/llms.txt`.** A plain-text index served at `/llms.txt` for AI assistants: the site name, a one-paragraph summary, and links to the main, guide and contact pages. Every link is a sitemap URL.
- **Tests.** `test/llms-txt.test.mts` checks the heading, summary, canonical www host, and that each linked page is in `app/sitemap.ts`. Added to the `test` script.

## 2026-10-07: Sentry scrubber security pass

- **Long secrets.** JWTs, bearer tokens, vendor keys (`sk_`, `whsec_`, `hlm_sk_`, `sntrys_`) and `key=value` secrets of any length are now redacted whole. The old bounded patterns left the tail of anything longer than their limit.
- **Truncation.** The 10k cut backs up to the previous delimiter, so half a secret can never survive at the boundary.
- **Encodings, URLs and key names.** URL queries and fragments (OAuth and magic-link tokens), percent-encoded emails, `Bearer%20...`, `token%3D...`, escaped JSON, `Authorization: Basic ...`, connection-string credentials and keys such as `passwd`, `pwd`, `jwt` and `Set-Cookie` are covered at any depth.
- **Fail closed, no bypass.** Events, transactions, breadcrumbs and logs are dropped if scrubbing throws. A second deep pass scrubs stack-frame vars, spans, contexts and tags, feedback events included (only the reporter's own `contexts.feedback` and user are kept).
- **Tests.** `test/scrub-hardening.test.mts` covers long JWTs, varied key lengths, secrets straddling the truncation boundary, hostile 20k strings, key variants and fail-closed behaviour.

## 2026-10-07: Sentry scrubber hardening

- The scrubber now fails closed: if scrubbing throws, `beforeSend`, `beforeSendLog`, `beforeBreadcrumb` and `beforeSendTransaction` drop the item instead of sending it raw.
- Strings over 10k characters are truncated before any regex runs, and every pattern uses bounded, linear-time repetition.
- Feedback events no longer skip scrubbing: only the reporter's `contexts.feedback` and `user` are kept; request, tags, extra, other contexts and breadcrumbs are scrubbed.
- Capture helpers forward ids, codes, counts and short enum strings only.
- Tests added for throwing scrubbers, adversarial long strings, feedback and capture context.

## 2026-10-06: Sentry standard

- Errors, logs and feedback now go to the `deckhelm_web` Sentry project. Client, server and edge share one options helper (`lib/sentry-options.ts`); server and edge init moved into `instrumentation.ts`, with `onRequestError`.
- Browser and server console output is forwarded as Sentry logs (`enableLogs`).
- One scrubber (`lib/scrub.ts`) covers events, logs, breadcrumbs and transactions/spans: emails, phone numbers, bearer/JWT tokens, API keys (`sk_`, `pk_`, `whsec_`, `hlm_sk_`, `sntrys_` and so on) and password/secret/token fields are redacted, and query strings are stripped from URLs.
- A visible "Send feedback" control in the header, mobile menu and footer opens the Sentry feedback form.
- Added `app/error.tsx`; checkout, lead and Stripe-session failures go through `captureServerError` (`lib/observability.ts`).
- `withSentryConfig` with a randomised tunnel route and source map upload; `.env.example` added.
- New `test/sentry.test.mts`.

## 2026-10-01: User journeys for OpenHelm

- Refreshed the analytics client so `dataLayer` gets `arguments` objects (gtag.js drops plain arrays) and added `identify()`.
- `pro_purchase_completed` is now the GA recommended `purchase` event.
- Buyers are identified with `oh_user_ref` (hash of their Stripe session id, computed server-side) and `oh_plan=paid`.
- New `pro_checkout_cancelled` and `purchase_confirmation_failed` events on `/pricing`.
- Tests cover the ref vector, token-to-ref, and the `dataLayer` shape.

## 2026-09-30: Hosting moves from Vercel to Helm7

- `npm start` now honours `$PORT`, which Helm7 assigns to the container.
- Sentry's environment is read from `NODE_ENV` in the server, edge and client configs.
- Added `test/no-vercel.test.mts` to prevent application code or package configuration
  from accidentally reintroducing Vercel-only assumptions.

## 2026-09-20: Search indexing and canonical-host remediation

- Kept `https://www.deckhelm.com` as the single canonical origin for metadata,
  robots and sitemap output.
- Removed incomplete legacy guide drafts from the published post collection, so
  publication, sitemap and static route generation use one source of truth.

## 2026-09-30: Publication metadata validation

- Updated the 15-post SEO expansion to use publication dates spread across the
  preceding week, as required by the editorial brief.
- Added a content-contract test for the expansion: metadata, word count,
  semantic keyword set, images, schema-driving blocks, links and date window.

## 2026-07-11: Blog expansion — 26 posts, featured images, richer schema

Expanded the blog from 11 short reference posts (~500 words each, text-only) into a 26-post
content library aligned with `docs/seo_geo_content_plan.md`'s keyword strategy.

- **Schema (`lib/posts.ts`)**: `Post` gained `category` (Academy/News/Reviews), `supportingKeywords`,
  `image`/`imageAlt`, and `howTo`. `Block` gained `h3`, `ol`, `quote`, `table`, `tldr` and `faq`
  variants. A new safe inline-link helper (`lib/post-render.tsx`) supports `[text](url)` syntax in
  body copy without `dangerouslySetInnerHTML` — links are built as real React nodes.
- **Content**: all 11 existing posts expanded to 1,200–2,500 words (were ~400–650) with a TL;DR,
  one data table, one attributed quote, and a 4–5 item FAQ each; 15 new posts added covering the
  plan's GEO-champion, high-intent-closer and semantic-cluster keyword gaps (deck vs patio, DIY vs
  contractor cost, composite vs wood, joist hangers, railing kits, deck screws, a stair-stringer
  skyscraper guide, a small-deck-ideas listicle, and two News-category trend pieces grounded in
  2026 NAHB lumber-price and Houzz outdoor-trends data). Numeric claims outside established IRC
  figures are cited to Angi, NerdWallet, Zonda's 2025 Cost vs. Value Report, NAHB, CPSC, Houzz or
  ICC; no fabricated statistics, no invented named experts — quotes are attributed to DeckHelm's
  own review team, consistent with the "no fabricated testimonials" rule from the redesign.
- **Featured images**: 26 photos sourced from Pexels via the Pipedream MCP integration, converted
  to WebP and self-hosted under `public/photos/blog/`, one per post.
- **Rendering**: `app/blog/[slug]/page.tsx` renders all new block types, an auto-generated table of
  contents from `h2` headings, a featured-image `PhotoPlate`, and emits `BlogPosting` JSON-LD plus
  conditional `FAQPage`/`HowTo` JSON-LD. `app/blog/page.tsx` cards show a thumbnail and category tag.
- Sitemap and `generateStaticParams` pick up all 26 posts automatically (no manual step needed).

## 2026-07-09: Premium redesign + real Pro fulfilment

A full product-quality overhaul: the site now reads like a seed-funded startup, and the Pro
purchase actually delivers a product.

### Design system (premium elevation, same "spec-plate" identity)
- New shared UI primitives in `components/ui.tsx` (single source of truth): `Section` full-bleed
  tonal bands (paper / dim / deep-ink / rust-tint), `Container`, `PageHeader`, `Eyebrow`,
  `ButtonLink`/`buttonClass`, and `PhotoPlate` (framed, shadowed `next/image`).
- Real deck photography, self-hosted and optimised to WebP in `public/photos/` (hero, timber-framing
  authority band, construction detail, lakeside, fire-pit). `next.config.ts` sets AVIF/WebP + 1yr
  cache. Sourced from Pexels (license-free).
- `app/globals.css`: depth tokens (`--shadow-plate`/`-lg`), `.photo-plate`, dark-band blueprint grid,
  deep-ink colour, print rules that hide site chrome so plans/prints come out clean.
- `components/icons.tsx`: thin line-icon set for value props / steps.
- Refactored `app/layout.tsx`: full-bleed `<main>`, logo mark (joist-and-beam SVG), primary CTA in
  the header, 4-column footer, and a real mobile menu (`components/MobileNav.tsx`).

### Pages
- **Homepage** rebuilt as a landing narrative: hero + photo + honest trust stats → live calculator →
  value props → how-it-works → dark authority/methodology band (real code citations) → calculators →
  why-build-to-code + FAQ → guides → CTA band. No fabricated testimonials.
- Every secondary page (calculators index + `[slug]`, states index + `[slug]`, blog index + `[slug]`,
  methodology, pricing, find-a-builder, 404) re-laid on the new section system with consistent
  headers, elevated cards and hover depth. `find-a-deck-builder` and `pricing` gained photo/visual
  hierarchy.

### Pro fulfilment — the revenue fix
- **Before:** `/pricing` charged $29 (live) and delivered *nothing* — success redirected to a page
  that ignored the status; no PDF existed anywhere. Copy also promised a "stamped" plan, contradicting
  the "not an engineering stamp" disclaimer.
- **Now:** a genuine deliverable. `components/PlanStudio.tsx` renders a permit-submittal packet from
  the buyer's exact deck — editable title block, plan view + new section/elevation drawing
  (`components/ElevationDiagram.tsx`), framing/footing/stair schedules, material list and a
  code-citation appendix, all print-optimised to Letter.
- Verified, non-bypassable access: `app/api/checkout` carries the sized deck in Stripe metadata and
  redirects to `app/api/pro/activate`, which retrieves the session, confirms it was **paid**, then
  grants lifetime access via a signed httpOnly cookie (`lib/pro.ts`). `app/plan` renders the Studio
  for cookie-holders (dev-only `?preview=1` bypass for testing) and a clear locked gate otherwise.
- Fixed all "stamped framing" copy → "code-referenced"; `/pricing` now describes the real packet and
  handles `?checkout=cancelled/error`.
- `components/CheckoutButton.tsx` takes an optional deck; the calculator has a "Create permit-ready
  PDF · $29" CTA that carries the current deck into checkout.
- New `test/pro.test.mts` (17 cases) covers token signing + deck↔metadata serialisation. Full suite:
  148 tests + 14,589 fuzz cases, `npm run build` and `npm run lint` clean.

## 2026-07-09: Live checkout enabled in Production

- **Stripe is now live**: created a live-mode Product (`prod_UqyRDqLbBhGbtx`) and Price
  (`price_1TrGUWLquINEUvRkKGty0M3g`, $29.00 USD one-time) via the Stripe CLI against account
  `acct_1TqZwILquINEUvRk` (confirmed `charges_enabled`/`payouts_enabled`/`details_submitted` all
  true beforehand). `STRIPE_PRICE_ID` is now set in Vercel Production, alongside the existing live
  `STRIPE_SECRET_KEY` — real customers hitting `/pricing` in production can now pay $29 for the Pro
  plan. Local dev and Preview/Development keep using the separate test-mode Product/Price so no
  real charge can ever come from a non-production environment.
- Did not execute a real test purchase (would charge an actual card); verified via
  `stripe get /v1/account` and the price/product creation responses instead.
- Resend domain `mail.deckhelm.com` confirmed verified by the user directly in their dashboard
  (the send-only API key still can't be used to check this programmatically — see 2026-07-07 entry).

## 2026-07-07: Live services wired up + scraper-resistant email

- **Resend + Stripe wired up**: `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `LEAD_FROM_EMAIL` (sending
  domain `mail.deckhelm.com`), and `STRIPE_SECRET_KEY` (live in Production, test in Preview/
  Development) are now set in Vercel and in local `.env.local` (gitignored, never committed).
- **Stripe checkout enabled in test mode**: created a test-mode Product (`prod_UqGvCevA4Qlvho`)
  and Price (`price_1TqaNTLT1iVyVaO3fMzPLkj6`, $29.00 USD one-time, matching the Pro plan on
  `/pricing`) via the Stripe CLI. `STRIPE_PRICE_ID` is set in Preview/Development only — Production
  still has no price ID, so live checkout stays in "coming soon" mode until a live-mode Product/
  Price is created and approved. End-to-end verified in a real browser: clicking "Get my
  permit-ready deck plan" redirects to a live Stripe Checkout session for the correct product/amount.
- Resend domain status for `mail.deckhelm.com` could not be verified: the API key provided is
  send-only and Resend rejects domain-management calls from it (`resend-cli domains list` / `doctor`
  confirm this). A full-access key is needed to check or complete domain verification.
- **Obfuscated public email** (`components/ObfuscatedEmail.tsx`): `hello@deckhelm.com` no longer
  appears as plaintext in server-rendered HTML or the client JS bundle on `/pricing` and
  `/find-a-deck-builder`. The address is stored reversed and only decoded client-side, post-hydration,
  via `useEffect`; a `(at)/(dot)` fallback covers no-JS visitors. `test/monetisation.test.mts` asserts
  the reversed constant still matches `SITE.email` so the two can't silently drift.

## 2026-07-06: Rebrand to DeckHelm

- Renamed the product from DeckCalc HQ to **DeckHelm** (`deckhelm.com`) across `lib/site.ts`
  (single source of truth for name/domain/url), `package.json`, header/footer/OG image, all
  metadata descriptions, contact email references (`hello@deckhelm.com`), and docs (README,
  changelog, SEO content plan).
- Renamed the GitHub repository and Vercel project from `deckcalchq` to `deckhelm`, updated the
  `origin` git remote, and renamed the local project folder to match.

## 2026-07-06: Premium redesign, AI-voice cleanup, and a real code-compliance bug fix

- **Joist count fix** (`lib/deck.ts`): the joist-count formula used `Math.floor`, which under-provided
  joists for any deck width that wasn't an exact multiple of the spacing, so the actual on-center
  spacing exceeded the code table's value the span was checked against (e.g. a 13 ft-wide deck at
  16" o.c. got 17.33" actual spacing instead of ≤16"). Switched to `Math.ceil`; added a regression
  test in `test/deck.test.mts` covering six non-exact widths.
- **Input-validation guard** for `species`/`spacing` in `computeDeck` (previously unvalidated, unlike
  every other field), and a clamp on `RailingInputs.postWidthIn` (previously used unclamped).
- **Exposed rail post width** in `RailingCalculator.tsx`: the engine already accepted a configurable
  post width but the UI had no field for it, silently pinning every layout to a 4×4 post.
- **Controlled-input display bug**: clearing the width/projection/soil-bearing fields showed a
  literal "0" while `computeDeck` silently clamped the value elsewhere, so the input box and the
  visible results disagreed. Inputs now display blank instead of a misleading 0 mid-edit.
- **Found and fixed a real whitespace-eating bug**: in this Next.js/Turbopack version, any JSX text
  node that starts immediately after a tag or `{expression}` loses its leading space if that same
  text node also contains an HTML entity (`&apos;`, `&quot;`, `&amp;`) anywhere within it (e.g.
  `{s.name} Deck Code` rendered as `New YorkDeck Code` on all 50 state pages; the homepage hero read
  "deck codein seconds"). Root-caused via a scratch test route, then removed HTML entities from JSX
  text sitewide in favor of literal `'`/`"`/`&` (valid and correctly rendered by React), and relaxed
  `react/no-unescaped-entities` in `eslint.config.mjs` to only flag `>` and `}` (the two that are
  genuinely ambiguous in JSX), so the fix doesn't get silently reverted by `npm run lint`.
- **Full visual redesign** off the generic default-Tailwind look (stone/amber palette, Arial body
  font, rounded-xl everywhere, shadow-sm cards) into a distinct "builder's spec-plate" identity: warm
  paper/ink color tokens with a burnt-orange accent, a serif display face (Fraunces) for headings, a
  technical monospace (IBM Plex Mono) for measurements/data/nav, sharp-edged cards, and a faint
  blueprint grid on the page background. New tokens live in `app/globals.css`; applied across every
  page and component.
- **Copy pass**: removed every em dash sitewide (128 instances across code comments and user-facing
  copy, including all 11 blog posts in `lib/posts.ts`) in favor of varied punctuation, and dropped an
  unsubstantiated "licensed" contractor claim from `/find-a-deck-builder` (the lead-gen network has
  no verification mechanism; same reasoning as the earlier removal of "vetted").
- Reworded a `lib/calculators.ts` comment that called static, typed-in-once search-volume strings
  "live" data.

## 2026-06-30: Affiliate commerce + contractor lead-gen

- Added `kind` to `CostItem` (`lib/cost.ts`) so cost-breakdown line items can be mapped to a
  product category without parsing label strings.
- New `lib/affiliate.ts`: single source of truth for Amazon search-link generation per cost item.
  Env-gated on `NEXT_PUBLIC_AMAZON_TAG`; produces a real, working Amazon search even when unset
  (just untagged, no fake/placeholder links).
- `CostBreakdown.tsx` now shows a "Shop materials ↗" link per relevant line item, an FTC affiliate
  disclosure (shown only when a tag is actually configured), and a CTA to `/find-a-deck-builder`.
- New `lib/lead.ts`: pure validation + HTML-rendering for the contractor lead form, independent of
  the Next.js request runtime so it's directly unit-testable.
- New `app/api/lead/route.ts`: homeowner lead capture, sends via the Resend REST API
  (`RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, optional `LEAD_FROM_EMAIL`). Mirrors the existing Stripe
  checkout route's graceful-degradation pattern: explicit 503 + fallback email when unconfigured,
  never a silent drop. Includes server-side validation and a honeypot anti-spam field.
- New `components/LeadForm.tsx` + `app/find-a-deck-builder/page.tsx`: homeowner-facing lead form,
  ISR `revalidate = 604800` (1 week), JSON-LD (`Service` + `FAQPage`), honest copy (no fabricated
  contractor counts or reviews).
- Wired into navigation (header/footer), `/pricing` (new "hire it out" CTA, contractor-recruitment
  blurb softened, dropping the unsubstantiated "vetted" claim), and `app/sitemap.ts`.
- Fixed a pre-existing rendering bug in `/methodology` (`42\")` rendered a literal backslash instead
  of a quote mark, now `42")`), which also cleared the only `npm run lint` failure.
- New `test/monetisation.test.mts`: covers affiliate query/URL generation and lead validation
  (required fields, email format, honeypot, HTML-escaping of user input). Wired into `npm test`.

No third-party keys (`NEXT_PUBLIC_AMAZON_TAG`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`,
`STRIPE_SECRET_KEY`) are set in the Vercel project yet; see README "Go live" section.

## 2026-06-14 to 2026-06-29: Initial build

See git log for the calculator engine, span tables, state pages, blog and Pro checkout scaffold
built before this changelog was introduced.

Generated Node analytics tests assert the empty error count without narrowing the mutable collection to `never[]`; storage-error checks remain unchanged.

Use a distinct `calculator_completed` value event so same-day historical seeded-result events cannot contaminate the success-only definition.

2026-11-06: The shared GA bootstrap disables implicit page views before startup, so the explicit route tracker owns the initial and subsequent SPA page views. Product value and active-return events remain enabled.

Page-view deduplication uses the actual browser URL at emission, preventing a stale React snapshot from double-counting URL hydration. The four-case Node check runs as `pageview-startup.check.mjs`, independently of Vitest discovery.
