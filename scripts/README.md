# Image optimization

Keep generated factory PNG masters in `assets/factory-ai`, interior-page artwork
masters in `assets/header-art`, product photos in `public/product-photos`, and
the logo in `public/brand`. The original factory photographs remain in
`public/factory-photos`. After replacing a master, run:

```sh
npm run images:optimize
npm run build
npm run images:check
```

Commit the generated `public/optimized` files and `src/data/imageManifest.json`
with the source change, plus the `public/factory-ai` and `public/header-art`
WebP exports. The optimizer preserves originals and creates WebP
variants with content-hashed filenames, plus a small PNG favicon. It performs
resizing and compression only, without changing photo colors or sharpening.

The active product-image mapping is:

- `brew-by-charles-tin-150g.png` - Brew by Charles PEKOE 1, 150g
- `brew-by-charles-fbopf-ex-sp.png` - Brew by Charles FBOPF EX SP, 100g
- `charles-brew-pouch.png` - Charles Brew, 200g
- `eddys-taste-pouch-200g.png` - Eddy's Taste 200g (default)
- `eddys-taste-500g.png` - Eddy's Taste 500g
- `eddys-taste-1kg.png` - Eddy's Taste 1kg
- `kudamalana-kahata-50g.png` - Kudamalana Kahata 50g (default)
- `kudamalana-kahata-500g.png` - Kudamalana Kahata 500g
- `kudamalana-kahata-1kg.png` - Kudamalana Kahata 1kg

The former Eddy's Taste kraft-pouch image is not displayed. Update
`src/data/siteData.js` when adding, removing, or reassigning a product image;
running the optimizer alone does not change catalogue content.

`ResponsiveImage` uses the manifest to select an image appropriate for the
display size and pixel density. Images default to native lazy loading and async
decoding; the homepage hero and main product image load eagerly. Factory gallery
enlargements use responsive versions requested when their lightbox opens. Normal browser caching
applies; production cache headers remain the hosting server's responsibility.

### Packaging variants

Keep packaging sizes of the same tea/grade under one product record and URL.
Add each supplied photograph to that product's `images` array with accurate
`alt` and a unique `packSize` label (Kahata: `50g`, `500g`, `1kg`; Eddy's Taste:
`200g`, `500g`, `1kg`). Keep the first
image as the default catalogue/detail view. Different grades still need their
own product records; do not duplicate catalogue cards just for pack weights.

Record confirmed weights with `packSize` even when only one pack exists. These
products use the same catalogue metadata and validated enquiry context, with a
static detail caption rather than unnecessary radio/thumbnail controls. Retain
large-image containment for single-size products too: the PEKOE 1 tin's bottom
was clipped at desktop widths before the shared containment rule applied to it.
Single-size acceptance flows are covered in `tests/single-pack-sizes.spec.js`;
keep their displayed weights, static HTML, and enquiry weights consistent.
Adding `packSize` also makes a product's enquiry link carry validated context:
update older bare-Contact assertions for that product, while ordinary Contact
navigation must still open the general form.

The detail chooser uses native radios/thumbnails and the shared large-image
frame; the catalogue lists the available sizes without nested interactive
controls inside its card link. Verify every pack's scale, complete seal/base,
keyboard selection/focus, touch targets, URL reload/back behavior, and selected
pack in the editable prepared enquiry. Selection query strings canonicalize to
the existing product/contact routes and must not become extra sitemap entries.
Initialize URL-dependent state after hydration to match the pre-rendered default
and validate context against catalogue records before prefilling the form.
Do not overwrite a message draft or copy printed prices, dates, or batch codes
into site content. Extend the product-family fixtures in `tests/pack-sizes.spec.js`
when adding packaging to another tea. The shared acceptance scenarios exercise
both families explicitly, including their different default weights and source
filenames; do not hardcode Kahata's 50g default into reusable behavior. Add new
scenarios for behavior those shared checks do not cover.
For pack-size groups, retain the all-width large-image containment rule
(`height: 100%; min-height: 0; max-height: 100%`). Portrait image boxes can exceed
a square frame at desktop widths too, even when mobile containment already
works. Keep the transparent radio input above its thumbnail face so pointer and
touch input reaches the native control, while its visible sibling shows focus.
Keep the card's image row automatic and its copy row flexible (`auto 1fr`): an
extra pack-size line must not stretch neighboring image rows and shift their
copy downward. Compare copy alignment per grid row when metadata changes.
Retain native radio behavior and explicitly wrap boundary arrow keys: WebKit
did not cycle from the final pack to the first in verification. Preserve focus
without scrolling and leave modified browser shortcuts untouched. Validate
internal links by resolved origin/path and check their query context separately;
valid pack/enquiry parameters are not additional public routes.

## Product-image update checklist

Use this checklist whenever a product photograph is replaced, added, or
reassigned. Home and Teas share the same product-card component; the detail page
uses its large-image variant. Verify all three surfaces, even when the requested
change mentions only Home.

### 1. Inspect the source and capture the current presentation

- [ ] Confirm the image belongs to the intended product. Inspect its aspect
  ratio, resolution, white/transparent margins, and how much of the canvas the
  actual package occupies. Equal file dimensions do not imply equal visual size.
- [ ] Capture the existing product-card row at a desktop width and the affected
  card/detail page on a phone. Compare before/after at the same viewport, zoom,
  and scroll position, after images and reveal animations have settled.
- [ ] Preserve the supplied image and label artwork. Do not recolor, crop,
  remove backgrounds, rewrite label text, or copy prices/contact details from
  the image into site copy unless requested. Keep unrelated content unchanged.
- [ ] For an approved replacement with cleared prices or batch/date values,
  use the supplied cleared master exactly. Verify the cleared fields in every
  selected pack and thumbnail; do not restore older artwork from backups.
- [ ] Review existing CSS overrides for that product before carrying them over
  to a replacement. Overrides may compensate for margins in an older source.

### 2. Replace the asset and regenerate responsive files

- [ ] Place the master in `public/product-photos`. Reuse its current descriptive
  filename for a direct replacement; update `src/data/siteData.js` only when the
  mapping or appropriate alt text actually changes. Keep backups outside public
  asset folders; the optimizer processes every image in those folders.
- [ ] For a new product or separate grade, add a record with its own ID, slug,
  grade, description, tags, and image. Keep an existing grade's record/URL intact.
  Products sharing a brand name must remain distinguishable by their grade
  badges. Home and Teas must show the complete catalogue; check for fixed limits
  that could silently hide another product. Review all grid rows at each size
  when the product count changes, without resizing individual cards by name.
- [ ] Update the README route list. Generic browser tests discover public routes
  from `src/data/seo.js`, including products derived from `siteData.js`; no manual
  test-route or catalogue-count list needs updating. Add specific acceptance
  tests for behavior the generic checks cannot cover.
  Verify its generated HTML, unique metadata/canonical, sitemap inclusion, and
  keyboard-accessible links from both catalogues. Derive claims from supplied
  product information; verify unfamiliar grade terminology before expanding it.
- [ ] Run `npm run images:optimize`, then `npm run build`. Do not hand-edit
  generated hashes, `srcSet`, or intrinsic width/height in the manifest. The
  optimizer must derive them from the replacement image.
- [ ] Keep `ResponsiveImage` and its existing responsive `sizes`, eager/lazy
  loading, and priority behavior. Do not replace it with a fixed-size image or
  point the catalogue directly at a large unoptimized source file.
- [ ] Verify the manifest and loaded browser `currentSrc` reference the new
  hashed variants. Confirm successful image loading and the correct natural
  aspect ratio. A successful request for an old cached image is not sufficient.
- [ ] Run `npm run images:check` after building. It checks every source/variant,
  intrinsic dimensions, proportional scaling, WebP format, content hashes, and
  byte-identical production copies. For a size report, pass an output path:
  `npm run images:check -- qa-artifacts/image-audit.json` (create the folder first).
- [ ] Retain the generated `sourceHash` in the manifest. It identifies the
  original PNG/product master used by the optimizer. The check fails if the
  source changed without regeneration, including replacements with identical
  dimensions. A valid old WebP/hash alone does not prove the new photo is used.

### 3. Preserve the card style and scope any sizing correction

- [ ] Compare the visible package against all its neighbors, not just the image
  element's box. Match overall visual scale, centering, and breathing room above,
  below, and beside the package. The complete lid/seal/base must remain visible.
- [ ] Start with the shared listing rule:
  `.product-photo:not(.large) .product-photo-stage img` uses 82% height, 82%
  maximum height, 86% maximum width, centered positioning, and `object-fit:
  contain`. Preserve the existing blend mode, filters, borders, shadows,
  backgrounds, typography, hover effects, and reveal animations.
- [ ] Treat percentages as source-dependent presentation settings, not universal
  package sizes. Charles Brew currently has a `.charles-pouch` override for its
  source composition. Do not copy it to other products without visual evidence.
  Kahata uses the shared sizing: its former `.ruby` 112% enlargement made the
  new, more tightly framed package look oversized and was removed.
- [ ] If a listing adjustment is needed, scope it to the affected product and
  `.product-photo:not(.large)`. Do not resize every product, change the grid, or
  alter `.product-photo.large` just to correct one thumbnail.
- [ ] Preserve equal card widths at each breakpoint. At widths up to 520px the
  current rule needs **both** `width: 100%` and `max-width: 440px` with centered
  margins. Automatic margins without an explicit width previously allowed
  Eddy's Taste to shrink to its shorter text. Do not use image dimensions or
  product-name length to determine the outer card width.
- [ ] On detail pages, ensure the image's rendered box fits inside the frame on
  every edge and retains its proportions. `object-fit: contain` alone cannot
  prevent clipping if the image element itself is taller than an
  `overflow: hidden` frame. Preserve the mobile large-image containment rule
  (`height: 100%; min-height: 0` at widths up to 820px).
- [ ] Fix the specific image constraint rather than hiding the defect with
  page-wide overflow suppression, enlarging unrelated containers, or changing
  text/section positioning.

### 4. Check responsiveness and existing behavior

- [ ] Inspect Home (`/`), Teas (`/teas`), and the affected product detail route.
  Include the other products in the comparison to catch shared-style regressions.
- [ ] Check at least 320, 375, 516, 520, 521, 768, 820, 821, and 1440 CSS pixels.
  Include the reported problem size, nearby widths, and both sides of any other
  breakpoint touched. For shared layout changes also check 1024, 1920, and
  2560px, landscape orientation, and 200% desktop-zoom-equivalent reflow.
- [ ] Verify equal card widths, intact text, consistent image scale, no
  horizontal scrolling, and no clipping inside the image/card frame. Page-level
  overflow checks alone missed earlier internal clipping and size mismatches.
- [ ] Check 2× pixel density as well as normal density. Keep `ResponsiveImage`
  `sizes` hints consistent with the grid's actual breakpoints. The current grid
  has five columns above 1400px, three at 1181–1400px, two at 821–1180px, and one
  below. An outdated 1100px image hint previously selected a 640px Charles Brew
  image too small for its two-column display at 1180px on a 2× screen; the 1180px
  hint and `tests/images.spec.js` now protect this case. Preserve CSS dimensions
  and optical scale when correcting only download-resolution hints.
- [ ] Verify the full package on the detail page at 375px and 320px, particularly
  its bottom edge. Confirm that a thumbnail-only fix leaves the large photo
  unchanged.
- [ ] Check scrolling reveals and hover behavior with normal motion, then
  reduced motion. Content and images must remain visible in both modes; retain
  the existing animation timings and positioning.
- [ ] Run the existing focused regressions against the current production build:

  ```sh
  npm run build
  npx playwright test tests/site.spec.js --project=chromium --project=webkit --grep "product cards keep|product detail photos|responsive layout and assets: /$|responsive layout and assets: /teas"
  ```

  This selects card-width and photo-containment checks plus responsive route
  checks for Home, Teas, and the product detail pages. Browser installation and
  full-suite commands are in the root README. Use the full suite when shared
  application behavior changes. If an engine cannot run, record the actual
  browser coverage and limitation; do not report unexecuted checks as passing.
- [ ] Run `npx playwright test tests/images.spec.js` for responsive source
  selection and eager/lazy loading checks in all configured browsers. A new
  product/shared-grid change requires `npm run check`, which also validates
  documentation and runs the full production/browser flow. Actual Google indexing still requires live deployment
  checks and Search Console; a local sitemap test establishes build readiness.
- [ ] Inspect side-by-side screenshots manually. Automated geometry checks do
  not establish that the visible package looks proportionate to its neighbors.
  Save evidence in ignored `qa-artifacts/` or the test output directory.

### 5. Review and publish the complete update

- [ ] Review the diff and include the intended master, newly referenced
  `public/optimized` variants, and `src/data/imageManifest.json`, plus any
  necessary scoped CSS/mapping edits. Check for accidental changes to other
  products; preserve unrelated work already present in the checkout.
- [ ] Commit generated variants with the manifest so every referenced URL exists.
  Do not rename an old hashed file to reuse its URL for different image content.
- [ ] When an image is replaced to remove displayed information, retire its
  superseded optimized copies from public assets as well as replacing the master.
  Compare the old/new manifest, verify each candidate is unreferenced and belongs
  to the intended product filename, and remove only those obsolete files. The
  optimizer writes new hashes but does not prune old variants. Check that fresh
  build output contains only the approved variants for those product photos.
  Match the browser's selected `currentSrc`/`srcset` to the current manifest;
  a matching product filename prefix alone can still identify an obsolete image.
- [ ] Build again if source assets, mappings, the manifest, or styles changed
  after the last successful build. Deploy the current `dist/` contents, including
  generated HTML and hashed assets. Updating only the source PNG does not update
  the images served through the manifest or pre-rendered pages.
- [ ] Regenerate any deployment ZIP from that same final build; do not upload
  an archive made before the image change. Follow the existing
  [cPanel deployment instructions](../CPANEL_DEPLOYMENT.md), including preserving
  the site's canonical, sitemap, and hosting rules.
- [ ] After deployment, confirm the new image on all three surfaces with a fresh
  request, verify the new asset URLs return successfully, and clear hosting/CDN
  caches if they still serve old HTML. Report separately what was changed,
  tested, committed, and actually deployed.
