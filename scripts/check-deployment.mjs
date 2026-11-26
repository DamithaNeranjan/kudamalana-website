import assert from "node:assert/strict";
import { getPageMetadata, indexablePaths, SITE_ORIGIN } from "../src/data/seo.js";

let failures = 0;
async function check(name, run) {
  try {
    await run();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}
const fetchPage = (url) => fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });

for (const path of indexablePaths) {
  await check(`public page ${path}`, async () => {
    const response = await fetchPage(`${SITE_ORIGIN}${path}`);
    assert.equal(response.status, 200, "expected HTTP 200");
    const html = await response.text();
    assert.match(html, /<h1[\s>]/, "missing pre-rendered content");
    assert.equal((html.match(/rel=["']canonical["']/g) || []).length, 1, "expected one canonical tag");
    assert.ok(html.includes(`rel="canonical" href="${SITE_ORIGIN}${path}"`), "canonical does not match the preferred URL");
    assert.ok(html.includes(getPageMetadata(path).title.replaceAll("&", "&amp;")), "wrong page title");
    assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i);
    assert.doesNotMatch(html, /<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i);
  });
}
await check("non-www redirects permanently to preferred www hostname", async () => {
  const alias = new URL("/our-story?utm_source=seo-check", SITE_ORIGIN);
  alias.hostname = alias.hostname.replace(/^www\./, "");
  const response = await fetchPage(alias);
  assert.ok([301, 308].includes(response.status), `expected permanent redirect, received ${response.status}`);
  assert.equal(new URL(response.headers.get("location"), alias).href, `${SITE_ORIGIN}/our-story?utm_source=seo-check`);
});
await check("HTTP redirects permanently to preferred HTTPS hostname", async () => {
  const response = await fetchPage(SITE_ORIGIN.replace("https:", "http:"));
  assert.ok([301, 308].includes(response.status), `expected permanent redirect, received ${response.status}`);
  assert.equal(new URL(response.headers.get("location"), SITE_ORIGIN).href, `${SITE_ORIGIN}/`);
});
for (const path of ["/website/%7Bwebsite%7D/unpublish", "/teas/not-a-product", "/seo-check-not-found"]) {
  await check(`genuine error status ${path}`, async () => {
    const response = await fetchPage(`${SITE_ORIGIN}${path}`);
    assert.ok([404, 410].includes(response.status), `expected 404/410, received ${response.status}`);
  });
}
await check("Sitejet API documentation is absent or explicitly non-indexable", async () => {
  const response = await fetchPage(`${SITE_ORIGIN}/api.php`);
  if ([404, 410].includes(response.status)) return;
  assert.equal(response.status, 200);
  assert.match(response.headers.get("x-robots-tag") || "", /noindex/i, "existing api.php needs its X-Robots-Tag header");
});
await check("sitemap uses only the preferred public URLs", async () => {
  const response = await fetchPage(`${SITE_ORIGIN}/sitemap.xml`);
  assert.equal(response.status, 200);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(urls.sort(), indexablePaths.map((path) => `${SITE_ORIGIN}${path}`).sort());
});
await check("robots.txt advertises the preferred sitemap", async () => {
  const response = await fetchPage(`${SITE_ORIGIN}/robots.txt`);
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
});
console.log(failures ? `${failures} deployment check(s) failed. Upload/merge the generated build and rerun.` : "All deployment checks passed.");
process.exitCode = failures ? 1 : 0;
