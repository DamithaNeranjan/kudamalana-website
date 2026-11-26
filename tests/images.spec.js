import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { visit, revealPage } from "./site-helpers.js";
import { products } from "../src/data/siteData.js";

const manifest = JSON.parse(await readFile("src/data/imageManifest.json", "utf8"));

test("catalogue images use optimized sources sharp enough for high-density screens", async ({ browser }) => {
  for (const width of [375, 820, 1100, 1180, 1280, 1440, 2560]) {
    const context = await browser.newContext({ baseURL: "http://127.0.0.1:4173", viewport: { width, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const page = await context.newPage();
    try {
      for (const route of ["/", "/teas"]) {
        await visit(page, route);
        await revealPage(page);
        const photos = await page.locator(".product-card img").evaluateAll((images) => images.map((image) => ({
          alt: image.alt, src: new URL(image.currentSrc).pathname, srcSet: image.srcset,
          loading: image.loading, decoding: image.decoding,
          width: image.getBoundingClientRect().width, density: devicePixelRatio
        })));
        expect(photos).toHaveLength(products.length);
        for (const photo of photos) {
          const entry = Object.values(manifest).find((entry) => entry.srcSet === photo.srcSet);
          expect(entry, photo.alt).toBeTruthy();
          expect(photo.alt.trim()).not.toBe("");
          expect(photo.src).toMatch(/^\/optimized\/.+\.webp$/);
          expect(photo.loading).toBe("lazy");
          expect(photo.decoding).toBe("async");
          const variant = photo.srcSet.split(", ").find((item) => item.startsWith(`${photo.src} `));
          expect(variant, photo.alt).toBeTruthy();
          const selectedWidth = Number(variant.split(" ")[1].slice(0, -1));
          const requiredWidth = Math.min(photo.width * photo.density, entry.width);
          expect(selectedWidth, `${route}: ${photo.alt} is undersized at ${width}px / 2x`).toBeGreaterThanOrEqual(requiredWidth * 0.9);
        }
      }
    } finally { await context.close(); }
  }
});

test("product detail uses an eager optimized image without a PNG download", async ({ page }) => {
  const masterRequests = [];
  page.on("request", (request) => { if (/\/product-photos\/.*\.png/.test(request.url())) masterRequests.push(request.url()); });
  await visit(page, "/teas/brew-by-charles-fbopf-ex-sp");
  const image = page.locator(".product-photo.large img");
  await expect(image).toHaveAttribute("loading", "eager");
  await expect(image).toHaveAttribute("fetchpriority", "high");
  await expect(image).toHaveAttribute("width", "1122");
  await expect(image).toHaveAttribute("height", "1402");
  expect(await image.evaluate((img) => img.complete && img.naturalWidth > 0 && img.currentSrc.includes("/optimized/"))).toBe(true);
  expect(masterRequests).toEqual([]);
});
