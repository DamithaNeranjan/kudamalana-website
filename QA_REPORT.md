# Website verification — 25 October 2026

## Changes

- Email updated to `kudamalana.info@kudamalana.lk` in Contact, every shared
  footer, and prepared enquiry emails.
- Phone displays updated to `(+94) 91 4203 449` and `(+94) 71 1254 964`.
  Both views share the same display data and existing international dial links.
- Corrected clipped 320px hero headings, product-image grid overflow, narrow
  trade cards, and tablet Contact/Visit headings. Long contact addresses wrap
  inside their cards and footer columns.
- Mobile navigation fits short landscape screens and scrolls internally.
  Escape, current-route selection, and resizing to desktop close it correctly;
  the button exposes its expanded state.
- Gallery focus enters the dialog, cycles within its controls, and returns to
  the opening thumbnail after closing. Short-screen images leave room for the
  caption and controls.
- Form errors are associated with their fields, announced, and focus the first
  invalid field. Mobile fields use 16px text and the email keyboard hint.
  The existing validation wording, enquiry options, and Prepare Email workflow
  are preserved. A native mailto-link handoff allows tests to intercept it.

## Coverage and evidence

- Regression run for the initial update: **58 passed** (29 Chromium, 29 WebKit), with zero
  failures, using the production build. Firefox could not start; see below.
  Each engine checks 364 route/width combinations plus 13 zoom-equivalent
  reflow cases, along with the interaction scenarios below.
- All 13 public routes checked at 320, 360, 390, 430, 768, 820, 1024, 1100,
  1280, 1440, 1920, and 2560 CSS pixels, plus 16 widths at and adjacent to the
  520, 820, 900, 1100, 1180, and 1400 breakpoints.
- Before/after full-page screenshots saved for every route at 320, 768, and
  1440px: 39 images in each set. Chromium's initial 156-case audit identified
  clipping/overflow in 14 cases. The updated 156-case audit has none.
- Compared visible page text against the baseline for all 13 routes, permitting
  only the three requested contact replacements: passed.
- Desktop image comparison at 1440px preserves every page's original height.
  Changed pixels are approximately 0.04–0.27% per page, localized to the contact
  details. Screenshot evidence is in `qa-artifacts/desktop-comparison.json`.
- Interaction checks cover internal destinations, active links, route reloads,
  back/forward, product/unknown-route recovery, short landscape menus, gallery
  wraparound/arrows/Escape/focus, and touch form use at 320×568.
- Validation checks cover empty and whitespace names, invalid email, the
  11/12-character message boundary, correction, all six enquiry types, and
  punctuation, Unicode, plus signs, and line breaks in prepared emails.
- Verified page metadata, local HTTP/runtime failures, broken images, keyboard
  focus, scroll reveals, and normal/reduced-motion styles. Reflow checked at
  720×450, equivalent to a 1440×900 desktop viewport at 200% browser zoom.
- Live Google Maps smoke check returned HTTP 301 followed by HTTP 200 for the
  embed. Deterministic regression tests stub this third-party frame.
- Production build passes. Existing React Router `use client` bundling notices
  are non-fatal and also occurred before these changes.

## Limits and follow-up

- Firefox 157 / Playwright build 1555 fails before loading the site on this
  Windows host (`browserType.launch: spawn UNKNOWN`). Direct launch identifies
  an incorrect side-by-side configuration; Windows' SideBySide log names the
  `mozglue` assembly. Reinstalling the official browser bundle did not repair
  startup. Firefox compatibility remains unverified here; its project remains
  enabled in the test configuration for a working host.
- WebKit's Windows defaults skip links during ordinary Tab traversal. Its
  keyboard check explicitly focuses links and verifies Enter activation;
  normal Tab traversal through buttons and dialog controls is also tested.
- Browser viewport/touch emulation does not verify physical devices, native
  mobile keyboards, OS-level zoom, or OS email-client configuration. Tests
  capture the mailto destination and content; no emails were sent and mailbox
  delivery was not tested.
- The dependency audit reports two existing high-severity findings in Vite
  7.3.6 and source-map-js 1.2.1. Those versions were already locked before this
  change; dependency upgrades were kept outside this visual/functional update.
- No hosting configuration or deployment was changed.

## Follow-up: consistent product-card widths

- Reproduced the reported sizing problem: the mobile cards used automatic
  horizontal margins without an explicit width, allowing shorter product text
  to shrink the card. At 320px Eddy's Taste measured 202.69px wide while the
  other cards measured 284px.
- Added `width: 100%` to the existing mobile card rule, retaining its 440px cap
  and centered position. No content, colors, images, or animations changed.
- New regression checks equal widths and expected available width on Home and
  Teas at 17 sizes from 320–1440px, including 515, 516, 517, 519, 520, and
  521px. Both Chromium and WebKit tests pass (68 route/viewport/browser cases).
  Captured and inspected the corrected 516px product grids. Production build
  and whitespace checks pass. The Firefox limitation above still applies.

## Follow-up: full product photos on mobile

- Reproduced the Brew by Charles bottom crop: the portrait image's automatic
  height exceeded the square frame on narrow screens, which clipped it.
- At widths up to 820px, constrain the image height to its frame and remove
  its automatic minimum height. Existing `object-fit: contain` preserves the
  complete image and its proportions; frame dimensions, desktop styling,
  artwork, and animation rules are unchanged.
- Both Chromium and WebKit containment tests pass for all four product-detail
  photos at 11 widths from 320–820px (88 route/viewport/browser cases), including
  375px. Inspected screenshots from both engines show the complete tin base.
  Production build and whitespace checks pass.

## Indexing correction — 28 October 2026

- Live checks confirmed missing canonicals on both public hostnames, identical
  empty initial app HTML on valid and invalid URLs, a successful response for
  the literal Sitejet template path, and a public Sitejet API documentation
  endpoint. The live sitemap used the non-preferred hostname.
- Added static HTML generation for all 13 pages, matching metadata during
  client navigation, the preferred `https://www.web.kudamalana.lk` origin,
  canonical-only sitemap/robots output, and a non-indexable error page.
- Generated cPanel/LiteSpeed configuration includes permanent hostname/URL
  redirects, explicit public routes, real 404s, and a `noindex, nofollow` header
  for an existing api.php. Missing products now remain error pages instead of
  redirecting to the catalogue.
- Full production build and **74 tests passed** (37 Chromium, 37 WebKit).
  Includes raw HTML without JavaScript, unique metadata, canonical consistency,
  error statuses, sitemap/robots, hydration, responsive layouts, both product
  sizing regressions, forms, navigation, gallery, and reduced motion.
- All 13 pages' visible text is identical to the immediate pre-change baseline.
  All 26 before/after screenshots at 375px and 1440px have identical dimensions
  and no differing pixels above the 8/255 per-channel comparison tolerance.
  Evidence: `qa-artifacts/seo-visual-comparison.json`.
- Firefox retains the previously documented Windows startup limitation.
  Apache/LiteSpeed rules are delivered and checked structurally; local HTTP
  tests use matching Vite preview behavior. They have not been deployed or
  executed on the user's cPanel server from this workspace. Verify with
  `npm run seo:check-live` after upload. Search Console recrawling/indexing is
  external and has not been validated.
- Upload and Search Console instructions: `CPANEL_DEPLOYMENT.md`.

## Subtle light-background texture — 26 November 2026

- Replaced the sparse body grid with a static 64px geometric paper weave in
  the existing green/brass palette at very low opacity. The ivory canvas,
  opaque cards/inputs, imagery, dark sections, and muted section treatments
  retain their existing styling. No DOM, content, spacing, or motion changes.
- Before/after comparison checked all 13 routes at 375px and 1440px: all text
  and measured header/section/footer/heading/form-control bounds are identical,
  with no horizontal overflow or clipped text. Screenshots and measurements
  are in `qa-artifacts/paper-before/` and `qa-artifacts/paper-after/`.
- Inspected the Story section on desktop and Contact on mobile to verify the
  texture stays behind the content and does not compete with cards or artwork.
- `npm run build` passes. Full existing suite passes: **37 tests in Edge** via
  `npx playwright test --config qa-artifacts/kahata-image-check.config.mjs`
  (the local override selects the installed Edge browser). Includes all route
  responsive checks, interaction/SEO cases, product regressions, and motion.
  Other browser engines were not run for this change.
- Updated the README's page-treatment guidance. Verification is local; no
  production deployment was performed.

## Brew by Charles FBOPF EX SP addition — 26 November 2026

- Added a separate premium Brew by Charles product at
  `/teas/brew-by-charles-fbopf-ex-sp`, with its own grade, description, tagline,
  tags, image, metadata, canonical, and generated public page. All four existing
  product records, including PEKOE 1 and its URL, are unchanged.
- Copied the supplied 1122 × 1402 PNG without altering its artwork. Generated
  four hashed WebP sizes (320, 640, 960, 1122px) and the manifest. The shared 82%
  listing-photo rule provides appropriate optical scale; no image-sizing
  exception or detail-frame change was needed.
- Home and Teas now show all five products. Removed Home's fixed four-product
  limit and count-specific copy. The shared grid uses five columns above 1400px,
  three at 1181–1400px, and its existing two-/one-column layouts below that.
  Colors, typography, card treatments, hover effects, and animation timing stay
  unchanged. Both Brew by Charles variants retain visible grade badges.
- Expanded the grade using the Sri Lanka Tea Board's
  [Types & Grades reference](https://pureceylontea.com/tea-diversity/).
  Premium/higher-grade positioning follows the request; low-grown/unblended
  information follows the supplied label. No prices, brewing instructions,
  certifications, or product-specific tasting notes were inferred.
- `npm run images:optimize` and `npm run build` pass. The build generates 14
  public pages plus the non-indexable error page. All generated variant files
  exist; a hash comparison confirms the supplied source is preserved exactly.
- **39 tests passed in installed Edge** using
  `npx playwright test --config qa-artifacts/kahata-image-check.config.mjs`.
  Coverage includes all 14 routes at 12 representative widths (320–2560px) and
  16 breakpoint-adjacent widths; photo containment, equal card widths, separate
  product links on phone/desktop, keyboard activation, existing interactions,
  raw HTML without JavaScript, hydration, unique metadata, canonicals, sitemap,
  aliases, and genuine error responses.
- Captured six baseline views of Home, Teas, and PEKOE 1 at 375/1440px, plus 64
  post-change views of those surfaces and the new detail page at 16 widths.
  No horizontal overflow, clipped text, or broken images were detected.
  Visually inspected the new tin against neighboring products and the complete
  mobile detail photo, grade wrapping, tags, and enquiry link. Evidence is in
  `qa-artifacts/new-product-before/` and `qa-artifacts/new-product-after/`.
- Fifteen additional normal-motion scenarios cover Home, Teas, and the new
  product at 375×667, 568×320, 844×390, 720×450 (200% desktop-zoom-equivalent
  reflow), and 1440×900. Focus visibility, hover feedback, reveals, and the
  enquiry link passed. Clean screenshots and `states.json` accompany the
  viewport report; reduced motion is covered by the main suite/captures.
- Verification is local browser emulation in Edge; other engines and physical
  devices were not tested for this addition. No commit, push, or deployment
  was performed. cPanel configuration is generated and checked structurally;
  actual hosting responses and Search Console indexing require post-deployment
  verification. Updated the README and image checklist for separate-grade
  additions and removed stale route counts from deployment guidance.

## Complete product-release audit — 26 November 2026

This follow-up extends the earlier Edge-only check to Chromium, Firefox, and
WebKit, and distinguishes local build readiness from the live deployment.

- Installed the project's current Playwright browser runtimes. Firefox now
  starts and completes the flows on this host; its historical startup limit
  does not apply to this run.
- `npm run test:e2e` successfully built all 14 public pages, ran the new image
  audit, and executed **123 browser scenarios** (41 per engine). The first run
  passed 122 and exposed one Firefox keyboard-test assumption: the scrollable
  navigation container receives focus before Home. A focused reproduction
  confirmed that Tab then reaches Home normally. Updated the test to accept
  that intermediate stop, wait for the open menu, and retain real keyboard
  activation. No application focus/scroll behavior was changed.
- Reran the affected keyboard/zoom scenario in all three engines:
  `npx playwright test tests/site.spec.js --grep 'keyboard focus and 200' --output=qa-artifacts/release-audit/keyboard-rerun --reporter=line`.
  **All three passed.** All 123 unique scenarios are therefore verified across
  the full run and focused rerun; the initial full-run failure is retained in
  `playwright-report/` and `test-results/` rather than described as a clean run.
- Functional coverage includes catalogue → both Brew by Charles variants →
  detail → enquiry, every internal link, direct reloads/history, desktop/mobile
  navigation, active states, gallery controls/wrapping/arrows/Escape/focus,
  contact validation/correction, minimum message length, every enquiry type,
  punctuation/Unicode/line breaks, and intercepted email preparation. No test
  messages were sent. Touch, focus, normal/reduced motion, landscape navigation,
  and 200%-zoom-equivalent reflow are covered.
- All 14 routes were checked at 28 responsive/breakpoint widths (320–2560px)
  per engine, plus card-width and mobile detail-photo regressions. Captured
  **56 complete page views** at 375/1440px across Chromium and WebKit. Reviewed
  all-page overview sheets and product presentation; no overflow, clipped
  text, broken images, or layout/style defects were found. Evidence:
  `qa-artifacts/release-audit/visual-report.json` and per-engine screenshots.
- Added `scripts/check-images.mjs`, `npm run images:check`, and browser image
  regressions. All **22 sources / 85 hashed WebP variants** pass source/manifest
  dimensions, aspect-ratio, WebP, filename-hash, and byte-identical `dist/` copy
  checks. Aggregate 640px previews total 1,503,744 bytes against 17,994,873 bytes
  of public masters (92% reduction; this comparison uses public masters, not
  the optimizer's larger original PNG inputs). Size report:
  `qa-artifacts/image-audit.json`.
- A new 2×-density check caught Charles Brew selecting a 640px image at the
  1180px two-column breakpoint. Corrected only the listing `sizes` hints to
  match the 1180/1400px grid breakpoints. The final high-density checks pass in
  all three engines at 375, 820, 1100, 1180, 1280, 1440, and 2560px on Home/Teas.
  CSS display dimensions, artwork, filters, and optical sizing are unchanged.
  Detail imagery loads eagerly with high priority and intrinsic dimensions;
  catalogue images remain lazy/async and use optimized URLs.
- Local SEO checks pass: unique titles and descriptions, one H1, pre-rendered
  content without JavaScript, hydration, matching canonical/robots after
  navigation, HTML/trailing-slash aliases for every public route, clean query
  canonicals, all 14 preferred sitemap URLs, and genuine non-indexable errors.
  cPanel rules are checked structurally; local preview emulates their policy.
- The actual map search and embed endpoints both returned HTTP 200 in a
  separate read-only smoke check (`qa-artifacts/map-smoke-check.json`). Automated
  browser/map screenshots use a stub for repeatability. These HTTP responses
  confirm availability, not the accuracy of Google's map marker or every
  third-party interaction.
- **Live deployment does not pass:** `npm run seo:check-live` reports 22 failures.
  The live origin still serves the 746-byte empty app shell without a canonical
  on Home/new product; missing/template URLs return 200; HTTP/non-www do not
  permanently redirect; api.php lacks noindex; sitemap/robots use the old
  non-www origin and omit the new product; `/contact` redirects to `/contact/`.
  Snapshot: `qa-artifacts/live-indexing-audit.json`. The current build and its
  generated rules need uploading/merging in cPanel, followed by a fresh live
  check and Search Console inspection. No deployment was performed.
- Updated README, CONTRIBUTING, the image checklist, and cPanel deployment
  instructions with the complete release flow and reusable image/indexing
  checks. `git diff --check` passes. Changes remain local/uncommitted.
- Browser tests emulate devices; physical-device compatibility, actual email
  delivery, real browser zoom, and Google's crawl/indexing decisions are not
  established. No Search Console account was accessed. These results are
  functional/responsive/SEO/asset checks, not a performance-score or full
  accessibility certification.

## Automatic change workflow — 26 November 2026

- Expanded AGENTS.md so ordinary product/image/feature requests inherit styling,
  responsive, image, accessibility, SEO, testing, QA, and relevant documentation
  responsibilities without repeated instructions. CONTRIBUTING defines the
  impact → implementation → checks → visual review → guide-update flow. New
  behavior needs appropriate acceptance coverage; guidance changes should
  capture reusable lessons rather than duplicating entire checklists.
- Added `npm run check` (documentation → build → image validation → browser
  regressions) and `npm run docs:check`. The documentation checker validates local
  file links and documented npm commands. Negative fixtures confirmed that a
  broken link and unknown command fail, while valid documentation passes.
  `qa-artifacts/check-quality-guards.mjs` records the exercised guard scenarios.
- Added `.github/workflows/quality.yml` for push/pull-request/manual runs with
  Node 24, locked dependencies, all three browser runtimes, read-only repository
  permissions, and 14-day test-artifact retention. YAML parsing, configured
  triggers/command/permissions, and the official actions' v7 tags were verified.
  Added a PR template to record impact, checks, new acceptance cases, guide
  updates or why none are needed, and delivery state.
- Generic route tests now derive from `indexablePaths`; catalogue/image checks
  use the product data without a fixed five-product count. The new generic
  visitor-flow test exercises every product on Home/Teas, its grade/image,
  detail page, enquiry CTA, and browser back navigation. Future data additions
  therefore enter the existing checks automatically; unique new features still
  require their own behavioral tests and visual review.
- Optimizer output now includes SHA-256 source checksums for all 22 masters.
  Image validation detects replacements that were not regenerated even when
  dimensions remain identical. A changed-source fixture failed as expected,
  then passed after exact restoration. All 85 WebP URLs/variants, image
  dimensions, source imagery, site content, and CSS match the preceding commit;
  the manifest change adds checksums only. `npm run images:optimize` passed.
- Generalized the capture utility: it reports added/modified/removed pages in
  `content-changes.json`, supports `--strict-content` for unchanged-copy work,
  stubs Maps, and fails on layout defects. Removed the old hardcoded contact
  replacements. An isolated no-baseline run recorded all 14 added pages and
  passed 168 layout cases; a second strict run correctly rejected one added,
  one modified, and one removed-page fixture while all 168 layout cases stayed
  clean. Existing baselines were preserved. Evidence:
  `qa-artifacts/capture-flow-check/verification.json`.
- The first full gate passed 125/126 scenarios and caught a Firefox enquiry
  click disrupted by route scrolling. JavaScript explicitly requested smooth
  scrolling even with reduced motion enabled, overriding the CSS preference.
  Corrected the route effect to use automatic scrolling under reduced motion
  and retain the existing smooth behavior otherwise. Added a navigation-scroll
  assertion to the motion regression and documented this maintenance lesson.
  Initial failure evidence is in `qa-artifacts/quality-initial-report/`.
- Rebuilt and ran catalogue/motion checks across all three engines:
  `npm run test:e2e -- --grep 'every catalogue|scroll reveals' --output=qa-artifacts/quality-scroll-fix --reporter=line`.
  All six passed. Final `npm run check` passes cleanly: documentation validation,
  the 14-page production build, all 22 source checksums/85 optimized variants,
  and **126 browser tests** (42 Chromium, 42 Firefox, 42 WebKit; 6.3 minutes).
  This includes the final catalogue and reduced-motion assertions. Local file
  links/npm command references and `git diff --check` also pass.
- GitHub-hosted execution and required-status rules have not been activated or
  verified: the workflow must first be committed/pushed with Actions enabled.
  An administrator must separately require the documented job status to block
  merges. No commit, push, repository-setting change, or deployment occurred.
  Local tests run on Windows; Ubuntu CI still needs its first actual run.
- Live hosting and Google's indexing status are intentionally separate from
  the local/CI gate. No live audit or Search Console inspection was repeated
  for this infrastructure change; the earlier deployment findings remain a
  separate follow-up. Tests intercept email handoffs and never send enquiries.

## Kudamalana Kahata packaging sizes — 26 November 2026

- Organized 50g, 500g, and 1kg as packaging options within the existing Kahata
  product/card/URL. The catalogue remains five teas and the build remains 14
  public pages. The 50g listing photograph stays primary; Home/Teas now list
  all available sizes, and the detail page shows labelled thumbnail radios
  that switch the full photograph. Grade, flavour description, tags, and the
  other four product records are unchanged.
- Copied both supplied 1086×1448 PNGs exactly, confirmed by SHA-256 comparison,
  and generated eight WebP variants plus manifest entries. All 24 sources and
  93 optimized variants pass source/hash, dimensions, aspect-ratio, and built
  copy checks. Package artwork is unchanged; no prices, dates, or batch codes
  were transcribed into site text. New visible copy is limited to sizes and
  enquiry context.
- Size selections use a replace-history `pack` query parameter so they can be
  shared/reloaded and restored when returning from Contact, without adding
  extra Back stops. Invalid size values fall back to the existing 50g default.
  All three photographs/size labels appear in pre-rendered HTML; canonical and
  sitemap entries retain the clean existing product URL.
- The enquiry CTA carries known product/pack values. Contact validates them
  against catalogue data and applies an editable retail-purchase message after
  hydration, without overwriting a message draft. Unknown contexts keep the
  ordinary general form. Prepared emails retain the correct mailbox, encoding,
  and current frontend-only behavior; automated handoffs are intercepted.
- Added native radio grouping, controlled-image associations, visible keyboard
  focus, and touch targets above 44px. Testing exposed thumbnail pointer
  interception, desktop portrait-photo boxes exceeding their square frame,
  and neighboring card copy shifting when the size line increased row height.
  Corrected the input stacking, scoped all-width image containment to pack
  groups, and made card image/copy rows `auto 1fr`. Existing palette, typography,
  image filters/framing, and animation timing are retained.
- Added eight acceptance scenarios in `tests/pack-sizes.spec.js`: catalogue
  discovery/alignment, keyboard/wrapping/history, all three photos across 19
  viewport/orientation/zoom-equivalent layouts, direct URL hydration/canonicals,
  raw HTML/sitemap, prepared enquiries for every size, invalid context, and
  320px touch interaction. Generic product checks now identify the main-stage
  image separately from thumbnails and include default pack context.
- The initial full run passed 145/150 cases. Three failures were the old link
  audit treating a valid query string as a different route; it now strictly
  validates resolved origin/path, with query behavior tested separately. WebKit
  did not wrap at the last radio; a boundary-only handler now wraps/focuses
  consistently while preserving native behavior and browser shortcuts. Firefox
  completed a page change after the new test's 10-second action limit; that
  limit is now 30 seconds. Failure evidence is preserved in
  `qa-artifacts/kahata-packs-initial-report/`.
- The corrected keyboard/history and navigation scenarios passed in all three
  engines (six targeted tests). Final `npm run check` passes cleanly: documentation
  checks, the 14-page production build, all 24 source/93 optimized-asset checks,
  and **150 browser tests** (50 Chromium, 50 Firefox, 50 WebKit; 7.8 minutes).
- Captured six baseline views at 375/1440px and 80 final Home/Teas/detail views
  across 16 widths, including all three selected photos. No overflow, clipped
  text, or broken images was found. Reviewed pack scale, complete seals/bases,
  thumbnail selection, aligned card copy, and main/detail layout. Six additional
  normal-motion views at 375×667, 568×320, and 1440×900 passed stable selection
  scrolling, visible focus, full-page wrapping, and prefilled-contact checks.
  Evidence: `qa-artifacts/kahata-packs-before/`, `qa-artifacts/kahata-packs-after/`,
  and its `normal-motion/` report/screenshots.
- Updated README, CONTRIBUTING, the image checklist, and cPanel instructions
  with the pack-family data model, maintenance lessons, and canonical/query
  behavior. Verification is local Windows browser emulation; physical devices,
  actual mail delivery, remote CI, production upload, and Google indexing were
  not verified for this addition. No commit, push, or deployment was performed.

## Eddy's Taste packaging sizes — 26 November 2026

- Added the supplied 500g and 1kg packs to the existing Eddy's Taste FBOPF
  product, alongside its original 200g brown pouch. Home and Teas retain one
  card with the 200g image and list all three sizes; the existing detail page
  uses the same thumbnail radio chooser and selected-pack enquiry as Kahata.
  The catalogue remains five teas and 14 public pages. No component, stylesheet,
  animation, tea-grade, flavour-description, or tag changes were needed.
- Copied the two 1086×1448 masters byte-for-byte (matching SHA-256 hashes),
  generated eight hashed WebP variants, and regenerated the manifest. Artwork,
  printed text, prices, batch codes, and dates were not edited or transcribed.
  All 26 source checksums and 101 optimized variants pass dimensions, aspect
  ratio, content-hash, and production-copy checks.
- Reused the existing validated URL/enquiry behavior: 200g is the default,
  non-default selections share/reload through `pack`, Back restores the chosen
  pack, and Contact prefills an editable retail-purchase enquiry. Query aliases
  keep the clean product/contact canonicals without new sitemap entries. The
  prepared-email behavior is unchanged; test handoffs are intercepted.
- Refactored the eight pack-size acceptance scenarios into explicit fixtures
  for Kahata and Eddy's Taste. Both now verify their own default size, source
  filenames, grade, catalogue links, responsive containment, radio/keyboard/touch
  use, history, hydration, pre-rendered HTML, canonical/sitemap, and every pack's
  correctly encoded enquiry. Explicit fixtures prevent missing data from
  silently removing a family's acceptance coverage.
- Updated README catalogue/pack documentation and the existing image guide's
  asset mapping and shared-test instructions. CONTRIBUTING and AGENTS already
  cover this same pack-size workflow; no new interaction or maintenance rule
  requires changes to those guides. No route or cPanel configuration changes
  were needed because the existing canonical page is retained.
- Captured eight baseline views at 375/1440px, then 96 Home, Teas, Eddy's Taste
  (each selected pack), and neighboring Kahata views across 16 widths: 320,
  375, 516, 520, 521, 768, 820, 821, 1180, 1181, 1280, 1400, 1401, 1440,
  1920, and 2560px. The capture audit found no horizontal overflow, clipped
  text, or broken images. Visual comparisons confirmed the original listing
  scale, equal mobile card widths, complete package seals/bases, clear selected
  thumbnails, and established desktop/tablet layout. Kahata detail captures
  at 375px and 1440px have identical before/after SHA-256 hashes.
- `node qa-artifacts/check-eddy-normal-motion.mjs` passed six additional
  detail/Contact views at 375×667, 568×320, and 1440×900, checking stable scroll
  positions when selecting a pack, visible keyboard focus, unclipped content,
  and correctly prefilled enquiry context. Evidence is saved under
  `qa-artifacts/eddy-packs-before/`, `qa-artifacts/eddy-packs-after/`, and its
  `normal-motion/` directory; the capture commands are
  `node qa-artifacts/capture-eddy-packs.mjs before` and
  `node qa-artifacts/capture-eddy-packs.mjs after`.
- Final `npm run check` passed: documentation checks, the 14-page production
  build, all 26 source/101 WebP asset checks, and **174 browser tests** (58 each
  in Chromium, Firefox, and WebKit; 9.5 minutes, no failures). This includes all
  public routes at the standard 12 widths from 320px to 2560px, pack-photo
  containment across 19 viewport/orientation/zoom-equivalent configurations,
  navigation/history, gallery focus/keyboard controls, form validation and
  intercepted handoffs, metadata/raw HTML, redirects, sitemap, and genuine
  non-indexable errors. `npm run docs:check` and `git diff --check` were repeated
  after this report's final documentation edit and passed.
- Verification used local Windows browser emulation, including touch/high-density
  cases and 200% zoom-equivalent reflow. Physical devices, actual email delivery,
  remote CI, deployed responses, and Search Console indexing were not verified.
  No live audit was repeated for this data/asset addition; previous deployment
  findings remain separate. No commit, push, repository-setting change, or
  deployment was performed.

## Single-size product pack weights — 26 November 2026

- Recorded the user-confirmed weights in the existing product image records:
  Brew by Charles PEKOE 1, 150g; Brew by Charles FBOPF EX SP, 100g; Charles Brew
  FBOPF, 200g. Home/Teas display singular `Pack` metadata for these products;
  their detail pages display a static `Pack size` caption using the existing
  metadata typography. Multi-size teas retain `Packs` and the existing radio
  chooser. No redundant selector or thumbnail is added for a single size.
- The shared enquiry flow now carries each single pack's known weight and
  prefills an editable retail-purchase message. Product names, grades, copy,
  image sources, listing scale, palette, and animation timing are retained.
  Routes, titles/descriptions, canonical origin, and 14-entry sitemap are
  unchanged; weights are present in pre-rendered HTML.
- Baseline inspection found the bottom of the PEKOE 1 tin clipped in its square
  desktop frame. Applied the existing all-width detail-photo containment rule
  to products with any confirmed pack metadata, including single-size products.
  Listing-photo rules and source files are unchanged. All 26 source hashes and
  101 WebP variants pass asset validation; no image regeneration was necessary.
- Added six explicit acceptance scenarios in `tests/single-pack-sizes.spec.js`
  for the three products: catalogue/detail labels and grade identity, absence
  of unnecessary selectors, phone/desktop photo containment, no-JavaScript
  content, clean canonicals, direct/default/invalid pack URL fallback, enquiry
  context, intercepted Unicode/multiline prepared emails, and Back navigation.
- Updated README's catalogue/pack table and the image guide's single-pack
  metadata, containment, and test instructions. CONTRIBUTING and AGENTS already
  cover shared metadata, responsive verification, and validated enquiry flows;
  their workflow needs no change for this extension.
- Captured 21 baseline views at 375/820/1440px and 112 final Home, Teas, and
  all five product-detail views across 16 widths: 320, 375, 516, 520, 521, 768,
  820, 821, 1180, 1181, 1280, 1400, 1401, 1440, 1920, and 2560px. The audit
  found no horizontal overflow, clipped text, or broken images. Visual review
  confirmed the simple captions, listing scale, equal card widths, responsive
  wrapping, and the complete tin base after containment correction. Eddy's
  Taste and Kahata detail screenshots match their baselines byte-for-byte at
  375, 820, and 1440px. Evidence: `qa-artifacts/single-packs-before/` and
  `qa-artifacts/single-packs-after/`; captured with
  `node qa-artifacts/capture-single-packs.mjs before` and
  `node qa-artifacts/capture-single-packs.mjs after`.
- `node qa-artifacts/check-single-packs-normal-motion.mjs` passed 18 additional
  normal-motion detail/Contact views covering all three products at 375×667,
  568×320, and 1440×900. Keyboard focus/Enter activation, single-size captions,
  correct enquiry weights, wrapping, and image loading passed. Reports and
  full-page captures are under the final capture's `normal-motion/` directory.
- The initial full gate exposed an outdated generic navigation assertion that
  expected a bare `/contact` after the PEKOE 1 enquiry CTA. The actual URL
  correctly carried `product=brew-by-charles&pack=150g`; updated the assertion
  and checked its prefilled message. Interrupted that run to correct the test
  and restart the complete gate. The initial failure's trace/screenshot/context
  are preserved in `qa-artifacts/single-packs-initial-navigation-failure/`.
  Ordinary Contact navigation remains covered separately as a general enquiry.
- Final `npm run check` passed cleanly: documentation validation, the 14-page
  production build, 26 source/101 optimized-asset checks, and **192 browser
  tests** (64 each in Chromium, Firefox, and WebKit; 9.9 minutes). This includes
  all new single-pack cases, both multi-pack families, every public route's
  responsive/SEO checks, navigation/history, gallery, validation, intercepted
  emails, keyboard/touch behavior, and zoom-equivalent reflow. Repeated
  `npm run docs:check` and `git diff --check` after the final report edit; both
  passed.
- Results establish local Windows browser-emulation coverage, including
  responsive/high-density/touch cases and 200% zoom-equivalent reflow. Physical
  devices, actual email delivery, remote CI, deployed HTTP responses, and Search
  Console indexing were not verified. No live hosting audit was repeated for
  these display/enquiry changes. No commit, push, or deployment was performed.

## Approved product photos with cleared price values — 26 November 2026

- Replaced Kahata 50g, 500g, and 1kg and Eddy's Taste 500g and 1kg with the five
  supplied `Gen Image - Price Details Removed.png` files. Copied each master
  byte-for-byte, verified against its source SHA-256, and retained its existing
  public filename. All five remain 1086×1448 with the same aspect ratio.
  Supplied label artwork is unmodified; the cleared numeric price/date/batch
  fields remain as supplied. Eddy's Taste 200g and all other photos are unchanged.
- Ran `npm run images:optimize`, generating 20 replacement WebPs and updated
  source/content hashes. Removed 24 unreferenced, superseded variants belonging
  only to these five filename families, including four older Kahata 50g exports.
  Public assets and the fresh build now contain only the 20 approved variants
  for these photos. Old files and references are absent from `dist/`; the other
  21 manifest entries are unchanged. Audit evidence:
  `qa-artifacts/price-free-photo-update/release-audit.json`.
- Application components, stylesheet, product copy/weights, enquiry behavior,
  routes, metadata, and canonicals are unchanged. No responsive styling fix was
  needed. Strengthened pack-photo assertions in `tests/pack-sizes.spec.js` to
  require the current manifest's exact `srcset` and selected asset URL; checking
  only a filename prefix could accept an obsolete photo with an old hash.
- The production build passed and still generates 14 public pages plus its
  non-indexable error page. `npm run images:check -- qa-artifacts/price-free-photo-update/image-audit.json`
  passed all 26 source/101 WebP checks, including hashes, proportions, dimensions,
  and identical built copies. `node qa-artifacts/audit-price-photo-release.mjs`
  passed exact-source, unchanged-image, retired-file, and generated-reference checks.
- Updated the existing image checklist with approved-master and obsolete-variant
  checks, and the cPanel guide with removal of retired public files during an
  authorized upload. Uploading over an old deployment does not remove deleted
  hashed assets. README, CONTRIBUTING, and AGENTS already cover this asset-only
  workflow and need no new UI/route instructions.
- Captured 16 baseline and 128 final Home, Teas, and selected-pack detail views
  across 320, 375, 516, 520, 521, 768, 820, 821, 1180, 1181, 1280, 1400, 1401,
  1440, 1920, and 2560px. All capture audits passed without overflow, clipped
  text, or broken images. Reviewed the cleared fields, all five replacement
  packs, thumbnails, complete seals/bases, and neighboring catalogue scale.
  The 16 matching before/after views retain identical page text and captured
  layout dimensions. Evidence: `qa-artifacts/price-free-photos-before/`,
  `qa-artifacts/price-free-photos-after/`, and
  `qa-artifacts/price-free-photo-update/capture-comparison.json`. Commands:
  `node qa-artifacts/capture-price-free-photos.mjs before`,
  `node qa-artifacts/capture-price-free-photos.mjs after`, and
  `node qa-artifacts/compare-price-photo-captures.mjs`.
- The targeted browser run passed **96 tests** (32 each in Chromium, Firefox,
  and WebKit; 6.3 minutes, no failures). It includes all image, multi-pack, and
  SEO scenarios plus responsive Home/Teas/affected details, card-width and photo
  containment, all-product enquiry flow, and normal/reduced-motion checks.
  Pack containment covers 19 viewport/orientation/zoom-equivalent configurations;
  high-density source checks include 2× screens. Email handoffs were intercepted.
  The exact `npx playwright test` command/filter is recorded in
  `qa-artifacts/price-free-photo-update/browser-command.txt`; browser evidence is
  under `qa-artifacts/price-photo-browser-results/`. Used the change matrix's
  focused image-replacement checks; the complete 192-test application suite was
  not rerun for this asset-only change. Final `npm run docs:check` and
  `git diff --check` passed after the report update.
- Verification is local Windows browser emulation. Physical devices, actual
  mail delivery, remote CI, deployed image responses/cache invalidation, and
  Search Console indexing were not verified. The new build and retired-file
  removals still need an authorized deployment before changing the live site;
  previously cached browser/CDN copies require refresh. No commit, push, or
  deployment was performed.

## Quieter desktop navigation indicator — 26 November 2026

- Replaced the full-width copper underline on desktop links with a small 3px
  brass dot beside the current page. Hover retains cream text feedback without
  an underline or an additional current-page marker. Reused the existing gold
  token, link spacing, and 180ms timing; the reduced-motion override still
  applies. Keyboard focus outlines, `aria-current`, navigation paths, and the
  mobile menu's active treatment are unchanged.
- Captured 34 baseline and 126 final screenshots, covering 32 baseline and 117
  final navigation states. Desktop checks include 1101, 1280, 1400, 1401, 1440,
  1920, and 2560px; mobile checks include 320×568, 375×667, 516×900, 768×1024,
  820×1180, 1024×768, 1100×900, 568×320, and 844×390. Reviewed idle, hover,
  keyboard focus, normal/reduced motion, product-page Teas highlighting, missing
  pages without a current marker, and open/scrolled mobile menus with Escape.
- `node qa-artifacts/compare-nav-marker.mjs` confirmed identical labels, link
  destinations, current-page semantics, focus states, and link geometry in all
  30 matching desktop cases. The four matching mobile screenshots are identical
  byte-for-byte. No horizontal overflow, clipped text, or broken-image findings
  were recorded by the capture audit. Evidence: `qa-artifacts/nav-marker-before/`,
  `qa-artifacts/nav-marker-after/`, and its `comparison.json`. Capture commands:
  `node qa-artifacts/capture-nav-marker.mjs before` and
  `node qa-artifacts/capture-nav-marker.mjs after`.
- Updated README's navigation treatment description. CONTRIBUTING and AGENTS
  already cover shared-navigation styling, accessibility, and responsive QA;
  no new workflow instructions were needed. Existing navigation/history,
  current-link, mobile-menu, keyboard, and motion regressions cover the retained
  behavior; no permanent test was added for cosmetic pixel values.
- Final `npm run check` passed cleanly: documentation checks, the 14-page
  production build, all 26 source/101 optimized-asset checks, and **192 browser
  tests** (64 each in Chromium, Firefox, and WebKit; 10.1 minutes). This includes
  active navigation/history, direct routes, every public page's responsive
  checks, keyboard/touch controls, gallery, forms with intercepted handoffs,
  metadata/canonicals, normal/reduced motion, and 200% zoom-equivalent reflow.
  Repeated `npm run docs:check` and `git diff --check` after the final report edit;
  both passed.
- Verification used local Windows browser emulation. Physical devices, remote
  CI, live deployment responses, actual mail delivery, and Search Console state
  were not checked for this CSS-only change. No commit, push, or deployment was
  performed.

## Subtle shared card surfaces — 26 November 2026

- Reviewed and retained the matching uncommitted card-surface draft already in
  the checkout. Light fact rows, information panels, product/process cards,
  sustainability/quality/trade cards, visit/contact cards, and enquiry forms
  use a very pale sage-to-cream wash derived from existing palette tokens.
  The static `--card-surface` gradient retains the original background colours
  as fallbacks. Product-photo frames keep neutral `--card-paper` backing;
  input fields retain their ivory surface. No content, spacing, borders,
  shadows, photographs, routing, or animation timing was changed.
- Reviewed the existing 16 baseline and 88 final page/viewport captures for
  Home, Estate & Factory, Teas, Sustainability, Quality, Trade, Visit, and
  Contact. Final widths are 320, 375, 516, 520, 521, 768, 820, 821, 1440, 1920,
  and 2560px. Capture audits found no overflow, clipped text, or broken images.
  `node qa-artifacts/compare-card-surfaces.mjs` confirmed unchanged text,
  geometry, padding, borders, shadows, and text colours for 68 matching cards.
  The 20 product-photo crops retain identical dimensions/framing; decoded
  pixels differ by at most one 8-bit channel level from compositing rounding.
  Primary, muted, and copper metadata text contrast against the gradient
  endpoints is at least 14.26:1, 4.79:1, and 4.60:1 respectively.
- The draft's complete current-browser report contains **192 passing tests**
  in Chromium, Firefox, and WebKit, with no failures, skips, or retries/flaky
  outcomes (11.93 minutes, completed at approximately 17:31 Sri Lanka time).
  Preserved it under `qa-artifacts/card-surfaces-after/verified-browser-report.html`.
  Ran `npm run build` again and verified that the production CSS and JavaScript
  filenames and SHA-256 contents exactly match the build used by that run;
  no application/style changes followed the tested draft. This is the current
  card treatment's report, not a reused result from the prior navigation change.
  The verified summary/signatures are in `verified-browser-summary.json` in
  the same directory. A second identical full browser run was unnecessary.
- Ran `node qa-artifacts/check-card-surfaces.mjs` against the rebuilt preview:
  all 18 fresh cross-browser surface/hover/focused-form views passed at 375px
  and 1440px, with normal and reduced motion. All three engines rendered the
  wash and preserved visible field focus. Local preview had stopped after
  the earlier browser run; restarted it before these checks. Evidence is under
  `qa-artifacts/card-surfaces-after/interaction-check/`.
- Fresh `npm run images:check` passed all 26 sources/101 variants without image
  regeneration. README documents the shared surface and neutral photo/field
  treatments. CONTRIBUTING and AGENTS already cover this styling/QA workflow;
  no new process guidance or permanent cosmetic-value tests were needed.
  Final `npm run docs:check` and `git diff --check` passed.
- Verification used local Windows browser emulation. Physical devices, remote
  CI, deployed appearance, actual email delivery, and Search Console state were
  not verified. No commit, push, or deployment was performed.

## Contact mailbox changed to info@kudamalana.lk — 26 November 2026

- Updated `estate.email` to `info@kudamalana.lk`. Contact, every shared footer,
  `mailto:` links, and all prepared enquiry emails use this shared value.
  Updated README's current mailbox and existing independent recipient/link
  expectations in the contact, multi-pack, and single-pack browser regressions.
  Historical report entries retain their dated mailbox values. Approved product
  artwork, other site copy, styling, and Prepare Email behavior are unchanged.
- `npm run build` passed. `node qa-artifacts/audit-email-change.mjs` verified
  the new mail links in all 14 public HTML pages and the absence of the former
  mailbox from their generated text. Captured two matching baseline Contact
  views at 375/1440px and four updated views at 320/375/820/1440px; contact/footer
  links, wrapping, image loading, and horizontal layout checks passed.
  Evidence: `qa-artifacts/email-change-before/` and `qa-artifacts/email-change-after/`.
- The focused browser run passed **30 tests** (10 each in Chromium, Firefox,
  and WebKit; 1.5 minutes). It covers contact links, every enquiry type, all
  product-pack recipient contexts, and responsive Contact/Trade/Visit pages
  across the standard 12 widths. Prepared-email handoffs are intercepted; no
  enquiries were sent. The exact command/filter is recorded in
  `qa-artifacts/email-change-after/browser-command.txt`; browser artifacts are
  under `qa-artifacts/email-change-browser-results/`.
- Used focused checks for this isolated data change; application interaction
  and stylesheet code are untouched, so the full 192-test suite was not rerun.
  No new maintenance rule was introduced beyond README's updated mailbox.
  Final `npm run docs:check` and `git diff --check` passed. Verification is local
  browser emulation; actual delivery, physical devices, remote CI, and live
  deployment were not verified. No commit, push, or deployment was performed.

## Refreshed main action buttons — 26 November 2026

- Updated the shared primary, outlined, dark, and form-submit action treatments
  with 6px corners, quieter 700-weight lettering, subtle palette-based surface
  highlights, refined borders, and soft shadows instead of the hard offset
  brass-button shadow. Primary brass and dark-green colours remain within the
  existing theme. Inline text actions remain lightweight. No button wording,
  link destinations, form behavior, content order, or image assets changed.
- Retained existing button padding and 48px minimum main-control height. Icons
  no longer shrink under crowded labels. Added clear pressed feedback and a
  contrasting dark/cream focus ring. Fine-pointer hover lift and arrow movement
  retain 180ms timing and apply only without reduced motion; touch/coarse-pointer
  and reduced-motion buttons remain steady. No JavaScript or new assets were
  needed for the presentation change.
- Captured 12 baseline and 72 final page/viewport views, with 88 baseline and
  198 final button states. Final widths: 320, 375, 520, 521, 768, 820, 821, 1100,
  1101, 1440, 1920, and 2560px. Reviewed Home's action variants, product enquiry,
  Trade, Visit, Contact, and missing-page recovery in idle, hover, keyboard-focus,
  and pressed states. Capture audits found no overflow, clipped text, or broken
  images. All 88 matching states retain their original wording, destination,
  class/role identity, and padding. Filled button text contrast against the
  surface endpoints is at least 5.53:1. Evidence: `qa-artifacts/action-buttons-before/`,
  `qa-artifacts/action-buttons-after/`, and its `comparison.json`.
- `node qa-artifacts/check-action-buttons.mjs` passed 66 additional checks in
  Chromium, Firefox, and WebKit: normal/reduced-motion hover and arrow behavior,
  visible keyboard focus, normal-motion Trade → Contact → prepared-email flows,
  and 320px touch navigation/validation. Valid email handoffs were intercepted
  and addressed to `info@kudamalana.lk`; no messages were sent. Evidence is under
  the final capture's `interaction-check/` directory. Capture/compare commands:
  `node qa-artifacts/capture-action-buttons.mjs before`,
  `node qa-artifacts/capture-action-buttons.mjs after`, and
  `node qa-artifacts/compare-action-buttons.mjs`.
- Updated README's shared-action styling guidance, including focus, touch,
  reduced motion, and minimum height. CONTRIBUTING and AGENTS already cover the
  shared-component quality workflow; no new process document or permanent
  cosmetic-value assertions were added.
- Final `npm run check` passed cleanly: documentation validation, the 14-page
  production build, all 26 source/101 optimized-asset checks, and **192 browser
  tests** (64 each in Chromium, Firefox, and WebKit; 10.0 minutes). All current
  navigation, product/enquiry, gallery, form validation, metadata/SEO, responsive,
  keyboard/touch, motion, and 200% zoom-equivalent regressions passed. Repeated
  `npm run docs:check` and `git diff --check` after the final report update;
  both passed.
- Verification used local Windows browser emulation. Physical-device behavior,
  remote CI, actual email delivery, deployed appearance, and Search Console
  state were not verified for this CSS-only update. No commit, push, or
  deployment was performed.
