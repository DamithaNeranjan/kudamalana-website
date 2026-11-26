# Kudamalana project instructions

Apply these repository-wide defaults to future fixes and features. Follow the
user's current requirements and higher-priority instructions when they differ.

## Automatic workflow for every change

- Apply these defaults to ordinary requests such as "add a product" or "change
  an image" without waiting for the user to request styling, responsiveness,
  image optimization, SEO, testing, QA, or documentation work separately.
- Before implementation, identify affected pages, shared components, user
  journeys, assets, and indexing behavior using CONTRIBUTING's change matrix.
  Implement the requested change and its necessary verification as one task.
- For new products, public pages, or shared behavior, run `npm run check` after
  the final relevant edit. It checks documentation, builds production output,
  validates optimized assets, and runs all configured browser regressions.
  Use the matrix's narrower checks for isolated/documentation-only changes.
- Existing generic tests automatically include public routes and catalogue
  products from the source data. Add acceptance tests for new interactions or
  states that those tests cannot cover. Never treat automatic discovery as
  proof that a new feature's unique behavior has been tested.
- Close the loop: inspect affected responsive views, record actual results and
  limitations in the handoff/QA report, and update the relevant existing guide
  with any new maintenance rule or reusable failure lesson. State why a guide
  needs no change when no new rule or behavior was introduced; do not invent
  documentation edits just to tick a box.
- Preserve these defaults during future instruction updates. Keep local
  checks, GitHub CI results, deployed responses, and Search Console indexing
  distinct. Do not commit, push, deploy, or change repository settings unless
  requested; checks do not authorize those actions.

## Find the existing pattern first

- Read the relevant parts of [README.md](README.md) and
  [CONTRIBUTING.md](CONTRIBUTING.md). Inspect the closest existing feature before
  designing a new one. Read only the additional guides relevant to the change.
- Preserve unrelated work in the checkout. Make the smallest coherent change
  that completes the requested behavior; avoid incidental redesigns/refactors.
- Reuse existing components, CSS variables, content records, and interaction
  patterns. Keep routine implementation choices moving without adding new
  approval steps; respect the user's authorized delivery scope.

## Preserve the established experience

- Match the current industrial estate theme: green/cream palette, brass/copper
  accents, serif headings, metadata typography, card/CTA treatments, and spacing.
  Reuse the effective tokens in `src/styles.css` rather than inventing a parallel
  theme or hardcoding a new palette. Explicit redesign requests can change this.
- Keep existing content, layout order, image assets, and animation behavior
  unless the request requires a change. A new feature should feel like part of
  the existing site; its necessary content is allowed, unrelated copy changes
  are not implied.
- Inspect the full CSS cascade, including later theme, media, and motion rules.
  Correct the responsible rule and scope exceptions narrowly. Do not hide
  clipping with global overflow suppression or resize other products to fix one.
- Preserve keyboard use, visible focus, semantic labels, error feedback, modal
  focus restoration, usable touch controls, and reduced-motion behavior.

## Use the project's sources of truth

- Product content, contact details, navigation, and existing page copy:
  `src/data/siteData.js`. Do not infer prices, certifications, or other claims.
- Shared metadata, canonical origin, and indexable route derivation:
  `src/data/seo.js`. Keep valid routes indexable and invalid routes genuine
  non-indexable errors. Do not canonicalize every page to Home.
- Product images: follow the complete
  [image-update checklist](scripts/README.md#product-image-update-checklist).
  Use `ResponsiveImage`, regenerate assets/manifest, and check Home, Teas, and
  detail pages. Compare visible package scale, not just image-element dimensions.
- Listing photo fixes belong under `.product-photo:not(.large)`; do not alter
  detail photo sizing accidentally. Retain equal mobile card widths and ensure
  the entire package fits inside detail frames.
- Keep the existing Prepare Email form behavior unless changing delivery is
  requested. Tests must intercept external handoffs and never send real enquiries.

## Verify changes at the right level

- Use the change-based verification matrix in [CONTRIBUTING.md](CONTRIBUTING.md).
  Test the requested behavior and neighboring behavior affected by shared code.
- For UI changes, inspect phone/tablet/desktop views, the reported viewport, and
  both sides of affected breakpoints. Compare screenshots at matching sizes and
  check internal clipping, optical scale, focus, and normal/reduced motion.
- Run `npm run build` for code, style, route, and asset changes. Run relevant
  existing regressions; use the full browser suite for shared behavior changes.
  Add meaningful regression coverage for new behavior or a demonstrated gap,
  not tests that merely repeat implementation details or trivial edits.
- New public pages must work on direct requests without JavaScript, hydrate
  correctly, have their own metadata/canonical, and participate in the derived
  sitemap. Update the relevant route data and test route coverage together.
- Documentation-only changes need link/command/consistency checks, not a browser
  run. Do not claim historical test results as evidence for the current change.
- Report actual commands, browsers/viewports tested, failures, and limitations.
  Fix regressions in scope; clearly identify checks unavailable on the host.

## Keep the guidance useful

- When a new failure reveals a reusable lesson, update the relevant existing
  checklist and add a regression test when it protects real behavior. Avoid
  duplicating long instructions across files or turning every small fix into
  a new process document.
- Review the diff before handoff. Include generated assets with their manifest.
  Keep local changes, commits, pushes, and deployments distinct in the report.
  Follow [CPANEL_DEPLOYMENT.md](CPANEL_DEPLOYMENT.md) for authorized publishing;
  build output and old deployment ZIPs are not interchangeable.
