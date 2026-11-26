import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { routes } from "./site-helpers.js";

const origin = "https://www.web.kudamalana.lk";

test("all public pages serve distinct content and self canonicals before JavaScript", async ({ request, browser }) => {
  const titles = new Set();
  const descriptions = new Set();
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    for (const route of routes) {
      const response = await request.get(route);
      expect(response.status(), route).toBe(200);
      const html = await response.text();
      expect(html, route).not.toContain('<div id="root"></div>');
      expect(html, route).toMatch(/<h1[\s>]/);
      expect(html, route).toContain(`rel="canonical" href="${origin}${route}"`);
      expect((html.match(/rel="canonical"/g) || []).length, route).toBe(1);
      expect(html, route).toContain('name="robots" content="index, follow"');
      titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
      await page.goto(`http://127.0.0.1:4173${route}`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}${route}`);
      await expect(page.locator("main")).not.toBeEmpty();
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description.trim().length, route).toBeGreaterThan(30);
      descriptions.add(description);
    }
    expect(titles.size).toBe(routes.length);
    expect(descriptions.size).toBe(routes.length);
  } finally {
    await context.close();
  }
});

test("invalid and reported technical URLs are 404 and non-indexable", async ({ request }) => {
  for (const path of ["/missing-page", "/teas/missing-product", "/website/%7Bwebsite%7D/unpublish", "/api.php", "/not-a-real-file.txt"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(response.headers()["x-robots-tag"], path).toContain("noindex");
    const html = await response.text();
    expect(html, path).toContain('name="robots" content="noindex, follow"');
    expect(html, path).not.toContain('rel="canonical"');
    expect(html, path).toContain("This page is not available");
  }
});

test("canonical and robots metadata follow client navigation without stale values", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat|Minified React error/i.test(message.text())) errors.push(message.text());
  });
  await page.goto("/missing-page");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.getByRole("link", { name: "Return Home" }).click();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  await page.locator(".desktop-nav").getByRole("link", { name: "Teas", exact: true }).click();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/teas`);
  await page.locator(".product-card").first().click();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/teas/brew-by-charles`);
  await expect(page).toHaveTitle("Brew by Charles PEKOE 1 | Kudamalana Ceylon Tea");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("aliases redirect and tracking parameters canonicalize to clean URLs", async ({ request }) => {
  const aliases = [["/index.html", "/"], ...routes.filter((route) => route !== "/").flatMap((route) => [[`${route}.html`, route], [`${route}/`, route]])];
  for (const [alias, target] of aliases) {
    const response = await request.get(`${alias}?utm_source=test`, { maxRedirects: 0 });
    expect(response.status(), alias).toBe(301);
    expect(response.headers().location, alias).toBe(`${target}?utm_source=test`);
  }
  const response = await request.get("/our-story?utm_source=test");
  expect(await response.text()).toContain(`rel="canonical" href="${origin}/our-story"`);
});

test("sitemap and robots advertise only the preferred public URLs", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(locations.sort()).toEqual(routes.map((route) => `${origin}${route}`).sort());
  expect(xml).not.toMatch(/api\.php|unpublish|404\.html|<lastmod>/);
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
  expect(await robots.text()).not.toContain("Disallow: /");
});

test("cPanel output includes host redirects, API exclusion and real error handling", async () => {
  // This checks the delivered configuration, not an Apache runtime. cPanel's
  // actual 301/404/header behavior still needs verification after uploading.
  const rules = await readFile("dist/.htaccess", "utf8");
  expect(rules).toContain(`RewriteRule ^ ${origin}%{REQUEST_URI} [R=301,L,NE]`);
  expect(rules).toContain(String.raw`www\.web\.kudamalana\.lk|web\.kudamalana\.lk`);
  expect(rules).toContain('Header always set X-Robots-Tag "noindex, nofollow"');
  expect(rules).toContain('<Files "api.php">');
  expect(rules).toContain("ErrorDocument 404 /404.html");
  expect(rules).toContain("RewriteRule ^ - [R=404,L]");
  expect(rules).not.toMatch(/RewriteRule\s+(?:\.\*|\^\.\*\$|\.)\s+\/?index\.html/);
});
