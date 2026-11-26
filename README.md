# Kudamalana Tea Estate website

A local React website for Kudamalana Tea Estate in Thalgaswala, Galle. The
site presents the estate story, factory, tea collection, sustainability and
quality information, trade enquiries, visit information, and contact details.

## Project instructions for future changes

- [AGENTS.md](AGENTS.md) contains persistent repository instructions for coding
  agents: reuse the existing design, preserve unrelated behavior, and perform
  appropriate verification before handoff.
- [CONTRIBUTING.md](CONTRIBUTING.md) provides the workflow, feature acceptance
  checklist, and change-based testing matrix for both people and agents.
- [Product-image checklist](scripts/README.md#product-image-update-checklist)
  covers asset replacement, consistent scale, card widths, and responsive fits.

Codex discovers `AGENTS.md` when starting work in the repository; other tools
may need to be pointed to it explicitly. See the
[official instruction-file guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
for discovery details. Keep new lessons in the relevant guide so future changes
benefit from them without relying on this chat's history.

These defaults apply to ordinary content/feature requests; there is no need to
repeat the responsive, styling, image, SEO, QA, or documentation requirements.
Use `npm run check` as the complete local gate. It validates documentation,
builds production output, checks optimized assets against their source hashes,
and runs the current browser suite. New public routes and catalogue products
are discovered automatically by the generic tests. Unique new interactions
still need their own acceptance tests and visual review.

[Website quality](.github/workflows/quality.yml) runs that same gate on GitHub
pushes, pull requests, and manual dispatches, preserving test reports for 14
days. It becomes active after the workflow is committed/pushed and Actions is
enabled. To block merges, a repository administrator must separately require
the **Build, images, SEO and browser checks** status in a branch rule/ruleset.
No repository setting, push, or deployment is performed by adding these files.
See [the contribution workflow](CONTRIBUTING.md#automatic-quality-gate) for setup,
coverage, and documentation responsibilities.

## Technology

- React 19 and Vite
- React Router
- Lucide icons
- Sharp-based responsive image generation
- Intersection Observer-based scroll reveals with reduced-motion support
- Lazy-loaded Google Maps embed and directions link for the factory location
- Frontend-only enquiry forms that open a prefilled email to
  `info@kudamalana.lk`

## Local development

```sh
npm install
npm run dev
```

Create a production build with:

```sh
npm run build
```

## Routes

- `/` - Home
- `/our-story` - Estate history, archival origin plate and timeline
- `/estate-factory` - Factory overview and photograph gallery
- `/teas` - Product catalogue
- `/teas/brew-by-charles` - Brew by Charles PEKOE 1 tin
- `/teas/brew-by-charles-fbopf-ex-sp` - Brew by Charles FBOPF EX SP tin
- `/teas/charles-brew` - Charles Brew pouch
- `/teas/eddys-taste` - Eddy's Taste
- `/teas/kudamalana-kahata` - Kudamalana Kahata
- `/sustainability` - Farming and environmental practices
- `/quality` - Food-safety and quality information
- `/trade` - Wholesale and trade enquiries
- `/visit` - Visit enquiries, factory location and embedded Google Map
- `/contact` - General contact form and Google Maps link

## Product catalogue

The public catalogue contains these products:

1. Brew by Charles - PEKOE 1, 150g cylindrical tin
2. Brew by Charles - FBOPF EX SP, 100g premium Extra Special tin
3. Charles Brew - FBOPF, 200g red pouch
4. Eddy's Taste - FBOPF, 200g brown pouch and 500g/1kg silver packs
5. Kudamalana Kahata - BOPF, silver packs in 50g, 500g, and 1kg sizes

Product content is centralized in `src/data/siteData.js`. Product card and
detail imagery shares the same warm, blended presentation treatment. Source
photographs remain in `public/product-photos`; responsive variants are selected
through `src/ResponsiveImage.jsx` and `src/data/imageManifest.json`.

### Pack sizes within one product

Packaging sizes share one catalogue card and the existing product detail page:

| Product | Pack sizes | Default listing/detail image | Detail page |
| --- | --- | --- | --- |
| Brew by Charles PEKOE 1 | 150g | 150g | `/teas/brew-by-charles` |
| Brew by Charles FBOPF EX SP | 100g | 100g | `/teas/brew-by-charles-fbopf-ex-sp` |
| Charles Brew | 200g | 200g | `/teas/charles-brew` |
| Kudamalana Kahata | 50g, 500g, 1kg | 50g | `/teas/kudamalana-kahata` |
| Eddy's Taste | 200g, 500g, 1kg | 200g | `/teas/eddys-taste` |

Each image record has a `packSize` label, including single-size products.
Catalogue cards show `Pack` for one size and `Packs` for multiple sizes. The
detail page shows a static pack-size caption for one size, or native radio
controls with thumbnails to display a selected pack at full size.
The query string `?pack=500g` or `?pack=1kg` can retain/share a selection, while
the canonical URL and sitemap keep the single clean product URL. Choosing sizes
replaces the current history entry, so Back returns to the catalogue rather
than stepping through each size choice.

The enquiry CTA carries a validated product/pack context to Contact and prefills
an editable retail-purchase message after hydration. Existing drafts are not
overwritten, invalid contexts are ignored, and ordinary contact links keep the
general form. Prepare Email still opens a prepared message without sending it.
Different tea grades remain separate products; different packaging sizes of
the same tea belong together. No prices or batch/date details are inferred from
package artwork. See the image checklist and `tests/pack-sizes.spec.js` when
adding another pack size.

## Content rules

Do not add unsupported prices, pack sizes, acreage, exact elevation, awards,
export destinations, ownership claims, or organic certification. Product grades
in the centralized product records are user-confirmed; do not infer grades for
other products. Keep ISO 22000:2018 food-safety certification distinct from
statements about organic farming practices.

## Images

Factory masters are stored in `assets/factory-ai`, public factory exports in
`public/factory-ai`, original reference photographs in `public/factory-photos`,
page-header artwork masters in `assets/header-art`, product photos in
`public/product-photos`, and brand assets in `public/brand`.
See `scripts/README.md` for the optimization workflow and
the README files within `assets` for internal image provenance.

### Updating product images

Follow the [product-image update checklist](scripts/README.md#product-image-update-checklist)
for every replacement. Check Home, Teas, and the product detail page together:
an image can load correctly while still looking oversized or being clipped.
Preserve equal card widths, comparable visible package scale, the existing
theme, and responsive behavior. Review source-specific zoom rules whenever the
image composition changes; listing-image adjustments must not resize the
detail-page photo unintentionally.

Regenerate responsive variants and the production build, then verify phone,
tablet, and desktop views before committing or deploying. The checklist includes
the required visual checks, regression commands, and known failure cases.

The homepage hero framing is controlled in CSS so the factory remains visible
beside the text overlay. Adjust its crop and position in `src/styles.css` rather
than regenerating the source image for layout-only changes.

Interior page headers use dedicated route-specific editorial artwork. Each
treatment keeps the shared industrial grid, dark green palette, brass details,
gold line icon, and estate metadata while changing the subject to match the
page. Header artwork is centralized in `src/data/siteData.js`, passed through
the `artwork` prop on `StandardPage`, and styled by the `.page-hero-art` rules.

Cards, information rows, galleries, and section introductions use a shared
scroll-reveal and hover-motion system. The observer is initialized by
`useScrollReveal` in `src/App.jsx`; its visual rules and reduced-motion fallback
are in the final motion section of `src/styles.css`.

## Page treatments

Main action links and form-submit buttons use softly rounded corners, subtle
brass/green surface highlights, and soft shadows. Preserve the existing palette,
48px minimum control height, readable labels, and contrasting keyboard-focus
rings. Hover lift and arrow motion apply only to fine pointers without reduced
motion; touch controls stay steady. Keep text-only action links lightweight.

Desktop navigation marks the current page with a small brass dot beside its
cream label. Hover brightens the text without adding an underline or a second
current-page marker. Preserve link spacing, `aria-current`, visible keyboard
focus, and the mobile menu's existing active treatment when updating navigation.

Plain light sections inherit a very faint geometric paper-weave texture from
the shared `body` background in `src/styles.css`. Keep it static and low contrast;
cards, form controls, photographs, dark sections, and the existing muted sections
retain their own surfaces. Adjust the shared canvas treatment rather than adding
decorative overlays or changing section spacing for this effect.

Light information, product, trade, visit, certification, and form cards share a
very pale sage-to-cream wash through `--card-surface`, derived from the existing
palette. Keep it static and low contrast, with the original card background as
a fallback. Product-photo frames use the neutral `--card-paper` backing, and
form fields retain their own ivory surface. Preserve borders, spacing, shadows,
and hover/reveal behavior when updating these card backgrounds.

The Our Story chronology pairs its timeline with a CSS-built estate archive
plate. The plate uses the verified original-factory year, location, craft and
factory registration already held in site content; its layout and geometric
decoration are defined under `.heritage-archive` in `src/styles.css`.

The Visit page includes a lazy-loaded Google Maps iframe and an external map
link. Contact also exposes the external map link. The displayed address,
Google Maps search URL and embed URL are centralized as `mapAddress`, `mapUrl`
and `mapEmbedUrl` on the `estate` object in `src/data/siteData.js`. The embed
uses Google's query-based URL and does not require an API key. Update all three
fields together if the public factory listing changes.

## Publishing

`npm run build` produces a cPanel-ready static website in `dist/`, including
pre-rendered HTML for all public pages, a non-indexable error page, a sitemap,
robots.txt, and Apache/LiteSpeed rules. The browser hydrates the existing React
pages to retain navigation, forms, and animation behavior. Node.js is needed for
the build only, not on the production host.

The preferred origin is `https://www.web.kudamalana.lk`, configured once in
`src/data/seo.js`. See `CPANEL_DEPLOYMENT.md` for uploading, merging the hosting
rules, and Search Console follow-up. Run `npm run seo:check-live` after deploying
to check public content, canonical URLs, redirects, real 404s, and the API's
indexing exclusion. This script is read-only; it does not deploy anything.

## Browser regression tests

Install the development dependencies and browser bundles once:

```sh
npm install
npx playwright install chromium firefox webkit
```

Run `npm run test:e2e` to build the production site, validate optimized image
assets, and test all three browser engines. Playwright starts a local production preview on port 4173, or reuses
one already running there outside CI. Run `npm run test:e2e:report` to view the
HTML results. To select engines, use:

```sh
npm run test:e2e -- --project=chromium --project=webkit
```

`npm run check` adds local Markdown-link and documented-command checks before
that complete flow. `npm run docs:check` is the lighter documentation-only check.

The suite covers all public routes at 12 representative widths from 320 to 2560px
and 16 additional breakpoint widths. It also checks navigation, gallery focus
and controls, contact validation, every enquiry type, encoded email handoff,
touch interaction, map configuration, reduced motion, local assets, metadata,
and reflow at the CSS viewport equivalent of 200% desktop zoom. SEO checks cover
unique titles/descriptions, crawlable HTML without JavaScript, matching canonical
URLs after navigation, aliases for every public route, and sitemap/robots output.

Run `npm run images:check` after a build to check source-content hashes, source/manifest dimensions,
variant proportions and hashes, and matching generated assets in `dist/`.
`npm run images:check -- qa-artifacts/image-audit.json` also saves a size report
(create `qa-artifacts/` first). Browser image checks verify eager detail loading,
lazy catalogue loading, optimized URLs, and suitable variants at 2× pixel density.
Keep image `sizes` hints aligned with the effective one-/two-/three-/five-column
breakpoints; they control downloaded resolution, not the displayed CSS size.

Enquiry tests intercept the prepared mailto link so no email app is launched
and no message is sent. Automated map tests stub Google responses for
repeatability; actual third-party availability is a separate smoke check.

For before/after screenshots and visible-content comparison, start a production
preview and run `npm run qa:capture -- baseline` before editing, then
`npm run qa:capture -- updated` afterward. Captures and diagnostic reports go
in ignored `qa-artifacts/`; browser results go in ignored `test-results/` and
`playwright-report/`. Keep the baseline when comparing subsequent changes.
Updated captures record added/modified/removed pages in `content-changes.json`
for review, so authorized additions do not require editing the capture script.
For a style-only change that must preserve all text, use
`npm run qa:capture -- updated --strict-content`. Layout failures always fail the
capture command. Google Maps is stubbed in these repeatable captures.

See `QA_REPORT.md` for this change's verification results and environment limits.
