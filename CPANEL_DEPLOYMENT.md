# cPanel deployment and Search Console recovery

Preferred public origin: **https://www.web.kudamalana.lk**.

## What was confirmed on 28 October 2026

- Both `https://web.kudamalana.lk/` and the preferred `www` hostname returned
  HTTP 200 with the same 746-byte HTML shell and no canonical tag.
- `/our-story` returned that same initial HTML. Its content and metadata only
  became available after JavaScript executed.
- `/website/%7Bwebsite%7D/unpublish` also returned the app shell with HTTP 200.
- `/api.php` returned public Sitejet API documentation with HTTP 200.
- The existing sitemap and robots.txt advertised the non-www hostname instead
  of the requested preferred hostname. Neither file was tracked in this repo.

These are confirmed deployment behaviors, not proof that every public page has
been rejected by Google. The two reported technical URLs are not pages that
should be requested for indexing.

## Upload the build

### Latest read-only check — 26 November 2026

`npm run seo:check-live` reports **22 failed checks** against the current host:
valid routes still return the 746-byte app shell without pre-rendered content;
the home page and new FBOPF EX SP route have no canonical in the source HTML;
non-www/HTTP requests do not permanently redirect to the preferred origin;
invalid/template URLs return HTTP 200; api.php lacks its noindex header; and
the sitemap/robots still advertise non-www URLs and omit the new product.
`/contact` redirects to `/contact/`, contrary to the generated clean-URL policy.

These responses show that the corrected local output/rules are not active at
the public origin. They do not prove Google's current indexing decisions.
The local build now contains 14 public pages; upload that complete current build
and merge its rules before requesting indexing validation. Preserve host-managed
files/settings. Review existing redirect rules or physical directories with the
host if `/contact` continues redirecting after the explicit route rules are in
place. The response snapshot is `qa-artifacts/live-indexing-audit.json`; dated
local/browser results are recorded in [QA_REPORT.md](QA_REPORT.md).

### Upload steps

1. Back up the **document root for `web.kudamalana.lk`**, including its hidden
   `.htaccess`, current robots.txt, sitemap.xml, HTML, and assets. Find the
   document root under cPanel → Domains. Do not upload into the separate
   `kudamalana.lk` document root by mistake.
2. Run `npm install` if needed, then `npm run build`. Upload the **contents** of
   `dist/` into the subdomain's document root, rather than nesting a `dist`
   folder. If using a ZIP, recreate it from this same final build and verify
   that index.html, sitemap.xml, robots.txt, and hidden .htaccess are at its root.
   An archive from a previous image/product change is not the current release.
   Complete the applicable release checks in [CONTRIBUTING.md](CONTRIBUTING.md)
   before packaging/uploading; `npm run test:e2e` includes the production build,
   asset checks, and full browser suite.
3. Enable **Show Hidden Files** in File Manager. Include the generated
   `.htaccess`; simply uploading index.html and assets is insufficient.
4. Merge the generated `.htaccess` routing/header rules with any cPanel-managed
   PHP directives or other necessary hosting settings. Replace the old
   catch-all SPA rewrite with the generated explicit route rules. Do not leave
   an earlier catch-all rule that intercepts invalid URLs before the 404 rule.
   Place this site's routing rules before unrelated fallback rules.
5. Replace the old robots.txt and sitemap.xml with the generated files. Keep
   domain-verification files and unrelated host-managed files intact. No PHP
   or Sitejet files need to be deleted by this change.
   For product-photo replacements that remove prices or other printed values,
   also remove the superseded image files listed as deleted in the release diff
   from the matching public asset paths. Uploading over existing files does not
   delete old hashed WebPs. Verify the exact paths against the current manifest
   and preserve unrelated assets; refresh cached HTML/CDN responses after upload.
6. Confirm that the certificate and domain aliases serve
   `www.web.kudamalana.lk`. TLS succeeded for this address during diagnosis;
   the generated rules redirect its non-www alias and HTTP permanently to it.
7. Clear the site's LiteSpeed/CDN cache if enabled, then run:

   ```sh
   npm run seo:check-live
   ```

The rules require Apache-compatible rewriting and response headers, supported
by the live LiteSpeed setup subject to the host's configuration. There is no
Apache/LiteSpeed runtime in this workspace: local preview tests emulate the
route/status policy, while the live check verifies the actual hosting behavior
after upload. A production HTTP 500 means the host rejected a directive; restore
the backed-up configuration and have the hosting provider check the error log.

## Expected results after upload

| Request | Expected behavior |
| --- | --- |
| Preferred hostname + any valid public route | HTTP 200, visible content in source HTML, one matching canonical |
| Non-www alias or HTTP | Permanent redirect to `https://www.web.kudamalana.lk`, preserving path/query |
| Valid route ending in `/` or `.html` | Permanent redirect to the existing clean route |
| Invalid path, including `/website/%7Bwebsite%7D/unpublish` | HTTP 404 with the existing error-page design and `noindex` |
| Existing `/api.php` documentation | `X-Robots-Tag: noindex, nofollow`; its PHP functionality is preserved |
| `/api.php` if no such file exists | HTTP 404 |
| `/sitemap.xml` | Only the preferred HTTPS/www public URLs, including every current product |

The generated build stores non-home pages as `.html` files. The explicit rules
serve them internally at their existing clean URLs without creating new public
links or changing page content. Error URLs are not redirected to the home page
or catalogue, and no canonical is assigned to an error page.

Pack selections such as `/teas/kudamalana-kahata?pack=500g` use the same generated
product HTML and canonical `/teas/kudamalana-kahata`; enquiry context similarly
keeps `/contact` as its canonical. Do not add pack query strings to the sitemap
or configure them as separate product pages. Upload the current HTML and all
new optimized pack images together, preserving query strings in redirects.

## Search Console follow-up

1. Use a verified Domain property covering these hostnames, or the URL-prefix
   property **`https://www.web.kudamalana.lk/`**. A URL-prefix property for the
   non-www hostname is different and does not cover the preferred hostname.
2. Submit **`https://www.web.kudamalana.lk/sitemap.xml`**. Remove/replace the
   obsolete non-www sitemap submission when appropriate for that property.
3. Inspect the preferred home page and representative valid routes (for
   example `/our-story`, `/teas/brew-by-charles`, and the new
   `/teas/brew-by-charles-fbopf-ex-sp`). Run **Test Live URL** and
   check the rendered/source content, successful HTTP response, and declared
   canonical. Request indexing only for genuine public content pages.
4. After the live checks pass, use **Validate Fix** on affected report groups
   where offered. Do not request indexing for `/api.php`, the literal template
   URL, or missing-product/error URLs. Their exclusion is intentional.
5. Allow Google to recrawl. Non-www/HTML aliases should be excluded in favor of
   their canonical destinations; a zero count of all excluded URLs is not the
   goal. Search Console reports can remain stale until recrawling, and these
   fixes cannot guarantee indexing, ranking, or a completion date.

References: [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
and [canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
