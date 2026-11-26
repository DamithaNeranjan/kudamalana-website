import { test, expect } from "@playwright/test";
import { visit, revealPage, inspectLayout } from "./site-helpers.js";

const detail = "/teas/kudamalana-kahata";
const origin = "https://www.web.kudamalana.lk";
const sizes = ["50g", "500g", "1kg"];
test.use({ actionTimeout: 30_000 });
const mainPhoto = (page) => page.locator(".product-photo.large .product-photo-stage img");
async function expectPack(page, size) {
  await expect(page.getByRole("radio", { name: size, exact: true })).toBeChecked();
  await expect(mainPhoto(page)).toHaveAttribute("alt", `Kudamalana Kahata BOPF tea ${size} pack`);
  await expect.poll(() => mainPhoto(page).evaluate((image) => image.currentSrc)).toContain(`/optimized/kudamalana-kahata-${size}-`);
  await mainPhoto(page).evaluate((image) => image.decode());
}

test("Kahata stays one catalogue product with all three pack sizes", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/teas"]) {
      await visit(page, route);
      const card = page.locator(`.product-card[href="${detail}"]`);
      await expect(card).toHaveCount(1);
      await expect(card.locator(".product-card-sizes")).toHaveText("Packs: 50g · 500g · 1kg");
      await expect(card.locator(".product-card-grade")).toHaveText("Grade BOPF");
      await expect(card.locator("img")).toHaveAttribute("alt", "Kudamalana Kahata BOPF tea 50g pack");
      await expect(card.getByRole("radio")).toHaveCount(0);
      await expect(page.locator('.product-card[href*="kahata"]')).toHaveCount(1);
      if (width === 1440) {
        const rows = await page.locator(".product-card").evaluateAll((cards) => {
          const groups = {};
          for (const card of cards) {
            const row = Math.round(card.getBoundingClientRect().top);
            (groups[row] ||= []).push(card.lastElementChild.getBoundingClientRect().top);
          }
          return Object.values(groups);
        });
        for (const row of rows) expect(Math.max(...row) - Math.min(...row)).toBeLessThanOrEqual(1);
      }
    }
  }
});

test("pack radios support keyboard wrapping and retain selection through enquiry history", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await visit(page, "/teas");
    await page.locator(`.product-card[href="${detail}"]`).click();
    const first = page.getByRole("radio", { name: "50g", exact: true });
    await first.focus();
    await expect(first).toHaveAttribute("aria-controls", "product-photo-kudamalana-kahata");
    await page.keyboard.press("ArrowRight");
    await expectPack(page, "500g");
    await expect(page.getByRole("radio", { name: "500g", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expectPack(page, "1kg");
    await page.keyboard.press("ArrowRight");
    await expectPack(page, "50g");
    await expect(page).toHaveURL(detail);
    await page.keyboard.press("ArrowLeft");
    await expectPack(page, "1kg");
    await page.getByRole("link", { name: "Enquire About This Tea" }).click();
    await expect(page).toHaveURL("/contact?product=kudamalana-kahata&pack=1kg");
    await page.goBack({ waitUntil: "networkidle" });
    await expectPack(page, "1kg");
    await page.goBack({ waitUntil: "networkidle" });
    await expect(page).toHaveURL("/teas");
  }
});

test("all pack photos and controls fit phone tablet desktop landscape and zoom layouts", async ({ page }) => {
  await visit(page, detail);
  const viewports = [320, 375, 516, 520, 521, 768, 820, 821, 1180, 1181, 1280, 1400, 1401, 1440, 1920, 2560]
    .map((width) => ({ width, height: width < 768 ? 667 : 900 }));
  viewports.push({ width: 568, height: 320 }, { width: 844, height: 390 }, { width: 720, height: 450 });
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const size of sizes) {
      await page.getByRole("radio", { name: size, exact: true }).check();
      await expectPack(page, size);
      await revealPage(page);
      const edges = await mainPhoto(page).evaluate((image) => {
        const photo = image.getBoundingClientRect();
        const frame = image.parentElement.getBoundingClientRect();
        return [photo.left - frame.left, photo.top - frame.top, frame.right - photo.right, frame.bottom - photo.bottom];
      });
      for (const edge of edges) expect(edge, `${size} containment at ${viewport.width}x${viewport.height}`).toBeGreaterThanOrEqual(-1);
      const audit = await inspectLayout(page);
      expect(audit.scrollWidth).toBeLessThanOrEqual(viewport.width + 1);
      expect(audit.clippedText).toEqual([]);
      expect(audit.brokenImages).toEqual([]);
    }
  }
});

test("pack URLs hydrate without errors and keep one product canonical", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error" && /hydrat|Minified React error/i.test(message.text())) errors.push(message.text()); });
  for (const [query, expected] of [["", "50g"], ["?pack=500g", "500g"], ["?pack=1kg", "1kg"], ["?pack=invalid", "50g"], ["?utm_source=test&pack=500g", "500g"]]) {
    await visit(page, `${detail}${query}`);
    await expectPack(page, expected);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}${detail}`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  }
  expect(errors).toEqual([]);
});

test("all packs are present before JavaScript without extra sitemap pages", async ({ request }) => {
  const response = await request.get(`${detail}?pack=1kg`);
  expect(response.status()).toBe(200);
  const html = await response.text();
  for (const size of sizes) expect(html).toContain(`/optimized/kudamalana-kahata-${size}-`);
  expect((html.match(/type="radio"/g) || []).length).toBe(3);
  expect(html).toContain(`rel="canonical" href="${origin}${detail}"`);
  expect(html).toContain("Available in 50g, 500g and 1kg packs.");
  const xml = await (await request.get("/sitemap.xml")).text();
  expect([...xml.matchAll(/<loc>([^<]*kahata[^<]*)<\/loc>/g)].map((match) => match[1])).toEqual([`${origin}${detail}`]);
  expect(xml).not.toContain("?pack=");
});

test("each selected pack prepares an editable correctly addressed enquiry without sending", async ({ page }) => {
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error" && /hydrat|Minified React error/i.test(message.text())) errors.push(message.text()); });
  for (const size of sizes) {
    await visit(page, `${detail}?pack=${size}`);
    await expectPack(page, size);
    await page.getByRole("link", { name: "Enquire About This Tea" }).click();
    await expect(page.getByLabel("Enquiry type")).toHaveValue("Retail purchase");
    const message = page.getByRole("textbox", { name: "Message", exact: true });
    await expect(message).toHaveValue(`I would like to enquire about Kudamalana Kahata (${size}).`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/contact`);
    await page.evaluate(() => {
      window.preparedPackEmail = null;
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () { if (this.protocol === "mailto:") window.preparedPackEmail = this.href; else click.call(this); };
    });
    await page.getByRole("textbox", { name: "Name", exact: true }).fill("Pack QA — ශ්‍රී ලංකා");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("buyer+packs@example.com");
    await message.fill(`${await message.inputValue()}\nPlease share availability & details.`);
    await page.getByRole("button", { name: "Prepare Email" }).click();
    const prepared = new URL(await page.evaluate(() => window.preparedPackEmail));
    expect(prepared.pathname).toBe("kudamalana.info@kudamalana.lk");
    expect(prepared.searchParams.get("subject")).toBe("Kudamalana Retail purchase");
    expect(prepared.searchParams.get("body")).toContain(`Kudamalana Kahata (${size}).\nPlease share availability & details.`);
    expect(prepared.searchParams.get("body")).toContain("Pack QA — ශ්‍රී ලංකා");
    await expect(page.locator(".form-error")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("unknown product or pack context keeps the ordinary contact form", async ({ page }) => {
  for (const query of ["?product=missing&pack=1kg", "?product=kudamalana-kahata&pack=invalid", "?product=brew-by-charles&pack=50g", "?product=%3Cscript%3E&pack=1kg"]) {
    await visit(page, `/contact${query}`);
    await expect(page.getByLabel("Enquiry type")).toHaveValue("General enquiry");
    await expect(page.getByRole("textbox", { name: "Message", exact: true })).toHaveValue("");
  }
});

test("pack choices and enquiry remain usable by touch on a 320px screen", async ({ browser, browserName }) => {
  const context = await browser.newContext({ baseURL: "http://127.0.0.1:4173", viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, hasTouch: true, isMobile: browserName !== "firefox", reducedMotion: "reduce" });
  const page = await context.newPage();
  try {
    await visit(page, detail);
    const choice = page.getByRole("radio", { name: "1kg", exact: true });
    const box = await choice.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await choice.tap();
    await expectPack(page, "1kg");
    await page.getByRole("link", { name: "Enquire About This Tea" }).tap();
    await expect(page.getByRole("textbox", { name: "Message", exact: true })).toHaveValue(/Kudamalana Kahata \(1kg\)/);
    await expect(page.locator('textarea[name="message"]')).toHaveCSS("font-size", "16px");
  } finally { await context.close(); }
});
