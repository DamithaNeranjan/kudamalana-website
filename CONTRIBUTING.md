# Making consistent changes

Use this workflow for image replacements, bug fixes, and new features. The aim
is to extend the existing experience while keeping its design, responsive
behavior, accessibility, and reliable interactions intact. The requested change
defines the scope; these defaults do not freeze the site against intentional
improvements or require a separate approval for routine implementation choices.

## 1. Establish the outcome and affected surfaces

Before editing, identify the visitor's task, the desired result, the existing
pattern to reuse, and how success will be checked. Resolve factual questions by
reading the implementation; ask only about missing decisions that materially
affect the result.

For a small fix, this can be a short working note. For a substantial feature,
record its user flow, input/output, applicable loading/empty/error/success states,
and acceptance criteria in the task or change description. Do not add extra UI
states where they serve no purpose.

List every affected surface. For example, replacing a shared product image
affects Home, the Teas catalogue, the detail page, responsive variants, and
generated HTML. Changing navigation can affect every route and keyboard flow.

## 2. Reuse the existing design and architecture

| Concern | Starting point |
| --- | --- |
| Page structure, cards, CTAs, forms, gallery | Closest existing component in `src/App.jsx` |
| Colors, typography, spacing, responsive layout, motion | Effective rules and CSS variables in `src/styles.css` |
| Product/contact/navigation content | `src/data/siteData.js` |
| Responsive image rendering and generated sizes | `src/ResponsiveImage.jsx`, `src/data/imageManifest.json` |
| Image integrity and high-density selection | `scripts/check-images.mjs`, `tests/images.spec.js` |
| Complete local/CI gate and documentation checks | `package.json`, `.github/workflows/quality.yml`, `scripts/check-docs.mjs` |
| Canonicals and indexable routes | `src/data/seo.js` and the existing SEO records |
| Static output and cPanel routing | `scripts/prerender.mjs`, `scripts/cpanel-config.mjs` |
| Existing behavior and viewport checks | `tests/site.spec.js`, `tests/seo.spec.js`, `tests/site-helpers.js` |

Prefer an existing component or a small extension to it. If a new reusable
component is justified, give it the same visual and interaction conventions;
do not introduce a second styling system for one feature. Match adjacent
sections' alignment, typography hierarchy, image framing, borders, shadows,
icon treatment, and interaction feedback.

CSS has multiple override sections. Check the final winning rule at the actual
viewport before editing the first matching selector. Keep product-specific and
viewport-specific exceptions explicit, and remove obsolete exceptions when
their original reason no longer applies.

Use the detailed [product-image checklist](scripts/README.md#product-image-update-checklist)
for assets. Preserve supplied artwork unless editing it is requested. Existing
image failures showed that successful loading and equal outer card widths alone
do not establish correct visible scale or prevent cropping inside a frame.

## 3. Build the complete user experience

- Preserve unrelated content and current animation behavior. Introduce only the
  layout/content changes the feature needs; preserve design continuity elsewhere.
- Handle the applicable input, validation, loading, empty, failure, success, and
  disabled states. Keep messages truthful: preparing an email is not sending one,
  and an unconnected service must not display a fake successful submission.
- Use semantic controls, meaningful accessible names, keyboard operation,
  visible focus, and deliberate focus management for overlays and validation.
  Check touch use and reduced-motion preferences as appropriate.
- Honor reduced motion in JavaScript-driven scrolling as well as CSS. Explicit
  `scrollTo({ behavior: "smooth" })` overrides the reduced-motion CSS rule and
  can move a target during rapid route/enquiry interaction. Retain ordinary
  smooth scrolling for users without that preference; keep the navigation-flow
  and reduced-motion regressions when changing this behavior.
- Keep content usable when text wraps, inputs contain long values, images load
  slowly or fail, the viewport rotates, or browser zoom changes. Fix constraints
  at their source instead of clipping the page to conceal a layout problem.
- For public routes, update routing, unique page metadata, and the source data
  used to derive the sitemap. Keep the preferred origin centralized. Check raw
  HTML, direct reloads, client navigation, hydration, and proper missing-page
  status; do not restore the catch-all HTTP-200 SPA fallback.
- Keep forms/maps/external links within their intended scope. Automated checks
  should intercept or stub external effects; never send test enquiries to the
  business. Verify real third-party availability separately when relevant.

## 4. Verify according to the change

| Change | Minimum relevant verification |
| --- | --- |
| Documentation only | Check local links, documented commands, and consistency with current code; `git diff --check` |
| Product image or image sizing | Image checklist; asset regeneration if the source changed; build; Home/Teas/detail visual checks; card-width/photo-containment regressions |
| A page's styles or content layout | Build; affected page and reused components at relevant viewports; wrapping, clipping, image loading, focus, and motion checks |
| Shared layout, navigation, or interactive component | Build; full browser suite plus manual inspection of affected flows and states |
| New feature with behavior or external data | Build; acceptance scenarios, meaningful new regression coverage, relevant existing tests, and appropriate failure/empty/loading states |
| New/changed public route or SEO/build pipeline | Build; SEO suite; direct response and no-JavaScript content, metadata, canonical/sitemap, missing routes, hydration, navigation, and relevant UI tests |
| New product or separate grade | Complete Home → Teas → detail → enquiry flow; retain existing products; image checks; full browser suite; new route in test coverage and generated SEO output |
| New pack size within an existing tea/grade | One product/card/canonical; image and size-label mapping; keyboard/touch chooser; every photo contained at responsive sizes; selection reload/back; validated enquiry context; raw HTML and no duplicate sitemap entries |

The standard complete browser run is:

```sh
npm run test:e2e
```

This runs Chromium, Firefox, and WebKit. Use available engines and report
coverage accurately. A missing browser/runtime is a verification limit,
not a passing result. Browser setup and targeted image commands are documented
in [README.md](README.md) and [scripts/README.md](scripts/README.md).

`npm run test:e2e` builds the site, runs `npm run images:check`, then executes
the browser suite. The image check validates every manifest source/variant,
dimensions and proportions, content hashes, and the copies in `dist/`. Browser
checks also verify high-density image selection at the catalogue breakpoints;
correct CSS sizing alone does not ensure the downloaded image is sharp enough.

For a product release, verify the whole visitor journey: both catalogue links,
grade identification, direct detail requests, reload/back/forward, the enquiry
CTA, form errors/corrections, and an intercepted prepared-email handoff. Include
neighboring products, navigation, gallery controls/focus, touch, normal/reduced
motion, landscape, and zoom-equivalent reflow. Confirm unique titles and
descriptions, self-canonicals, HTML/trailing-slash redirects, crawlable initial
HTML, genuine error responses, and complete canonical sitemap/robots output.

Keep local indexability, deployed HTTP behavior, and Google's actual indexing
status separate. Run the read-only `npm run seo:check-live` to audit an existing
deployment, or after an authorized upload. Record failures rather than calling
them passing because the local tests pass. Only Search Console can confirm its
reported crawl/indexing state; follow [CPANEL_DEPLOYMENT.md](CPANEL_DEPLOYMENT.md)
for the hosting and Search Console follow-up.

For UI work, check the reported size plus representative phone, tablet, and
desktop widths. The project checklist uses 320, 375, 516, 520, 521, 768, 820, 821,
and 1440px; inspect other changed breakpoints on both sides. Shared layout work
also needs larger screens, landscape, and zoom-equivalent reflow. Inspect normal
and reduced motion and hover/keyboard/touch behavior when affected.

Capture before/after evidence at identical viewports and settled image/motion
states. Keep it in ignored `qa-artifacts/` or test output. Visually compare new
work with adjacent unchanged elements; a passing numeric test is not a visual
quality review. Add tests when they address a meaningful behavior or observed
failure; avoid brittle assertions for incidental implementation details.

Run checks after the final relevant edit. Broaden or repeat them when new
failures, changes, or unresolved concerns justify it. Documentation edits do not
require rerunning the application's entire suite.

## 5. Definition of done and handoff

- [ ] Requested user flow and acceptance criteria are implemented.
- [ ] New UI matches existing patterns; unrelated styles/content are preserved.
- [ ] Affected pages, responsive layouts, accessibility, and applicable states
  were checked at the appropriate level.
- [ ] Required build and relevant tests passed, or remaining failures/limits are
  clearly identified. Record actual commands, browser engines, and viewports;
  do not recycle an earlier task's passing count.
- [ ] Diff reviewed; only intended changes are included. Source assets, generated
  variants, and the manifest agree; public content/SEO output is consistent.
- [ ] Relevant docs/checklists reflect new behavior and reusable lessons. Add
  dated evidence to `QA_REPORT.md` when it materially updates verification
  history; do not turn that historical report into a competing instruction file.
- [ ] Handoff states what changed, how it was verified, and whether it is local,
  committed, pushed, or deployed. Respect the requested delivery scope.

For an authorized deployment, follow [CPANEL_DEPLOYMENT.md](CPANEL_DEPLOYMENT.md),
rebuild any archive from the final `dist/`, and verify the deployed result.
Instructions guide the work; tests and visual inspection provide evidence.
The workflow below automates repeatable checks; it cannot establish visual
quality or guarantee defect-free work by itself.

## Automatic quality gate

The root AGENTS.md applies this workflow to ordinary requests without a reminder
to test, preserve styles, optimize images, check SEO, or update guidance. Keep
durable requirements there, detailed procedures in the existing guides, and
dated outcomes in QA_REPORT.md. A new rule should explain the behavior to
preserve and the failure it prevents, rather than restating an entire checklist.

1. Identify impact using the change matrix. Reuse the closest existing pattern
   and define the new behavior/states and acceptance scenarios before editing.
2. Implement the requested change with its necessary responsive, accessibility,
   asset, and metadata work. Preserve unrelated content and design decisions.
3. Public routes in `src/data/seo.js` automatically receive all-route layout,
   navigation, metadata, and sitemap checks. Products in `siteData.js` also
   receive catalogue/detail/enquiry and image checks. Do not maintain a second
   route/count list in generic tests. Add targeted tests for a new interaction,
   integration, edge case, or failure that existing checks do not exercise.
   Packaging sizes are image options within an existing product, not extra
   generic product routes; also exercise the pack-specific acceptance tests.
4. For product/public-route/shared changes run `npm run check`: documentation
   links/commands → production build → source-hash/optimized-asset checks →
   Chromium/Firefox/WebKit regressions. Use the matrix's narrower checks for an
   isolated or documentation-only edit; never describe skipped coverage as run.
5. Review before/after responsive views and changed interaction states. The
   capture tool reports added/modified/removed content for deliberate review;
   use `--strict-content` for style-only work. A green CI result cannot judge
   package optical scale, copy accuracy, or visual consistency by itself.
6. Update the relevant existing guide for any changed maintenance procedure or
   new lesson. Record material QA evidence/limits and report the delivery state.
   If no guide needs a change, briefly explain why in the handoff/PR instead of
   making a meaningless edit. Use the PR template as the review record.

`.github/workflows/quality.yml` runs `npm run check` for pushes, pull requests,
and manual dispatch on Ubuntu with Node 24, locked dependencies, and all three
browser runtimes. It retains test reports/traces for 14 days and does not deploy,
send enquiries, modify source files, or audit the production host. Keep live
checks separate so an older deployment does not fail an unrelated local change.

After committing/pushing the workflow with Actions enabled, confirm its first
run. To require passing checks before merge, an administrator can add
**Build, images, SEO and browser checks** to the target branch's required status
checks in GitHub rulesets/branch protection. This is a separate repository
setting, not enabled merely by adding workflow YAML. Do not use `--no-verify`,
skip tests, or weaken assertions to bypass a real failure. Diagnose expected
platform differences and retain equivalent behavioral coverage, as with the
documented Firefox scroll-container focus stop.

## Using the instructions in future tasks

Open the repository in Codex. Its root `AGENTS.md` supplies persistent project
guidance; no repeated copy/paste of this checklist is needed in each task.
For another editor or agent, explicitly provide `AGENTS.md` and this guide if it
does not discover repository instructions itself.

A short task prompt is enough, for example:

> Add [feature].

The established project instructions supply the quality workflow. Include only
the feature's specific requirements, supplied assets, or intentional exceptions
in the request; there is no need to paste this checklist each time.

If an instruction changes in an already-running agent session, have it read the
updated file explicitly, or start a fresh session so it discovers the new
guidance. Keep durable rules short in `AGENTS.md`; keep detailed, task-specific
procedures in their existing guides.
