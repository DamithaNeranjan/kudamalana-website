import { test, expect } from "@playwright/test";
import { visit, revealPage, inspectLayout } from "./site-helpers.js";

const origin = "https://www.web.kudamalana.lk";
const singlePacks = [
  { slug: "brew-by-charles", name: "Brew by Charles", grade: "PEKOE 1", size: "150g" },
  { slug: "brew-by-charles-fbopf-ex-sp", name: "Brew by Charles", grade: "FBOPF EX SP", size: "100g" },
  { slug: "charles-brew", name: "Charles Brew", grade: "FBOPF", size: "200g" }
];
test.use({ actionTimeout: 30_000 });

for (const { slug, name, grade, size } of singlePacks) {
  const detail = `/teas/${slug}`;
  test(`${name} ${grade} shows its single ${size} pack on both catalogues and detail without a selector`, async ({ page, browser }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ["/", "/teas"]) {
        await visit(page, route);
        const card = page.locator(`.product-card[href="${detail}"]`);
        await expect(card).toHaveCount(1);
        await expect(card.locator(".product-card-sizes")).toHaveText(`Pack: ${size}`);
        await expect(card.locator(".product-card-grade")).toHaveText(`Grade ${grade}`);
        await card.click();
        await expect(page.locator(".product-pack-size")).toHaveText(`Pack size: ${size}`);
        await expect(page.getByRole("radio")).toHaveCount(0);
        await expect(page.locator(".product-photo-strip")).toHaveCount(0);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}${detail}`);
        await revealPage(page);
        const audit = await inspectLayout(page);
        expect(audit.scrollWidth).toBeLessThanOrEqual(width + 1);
        expect(audit.clippedText).toEqual([]);
        expect(audit.brokenImages).toEqual([]);
        const edges = await page.locator(".product-photo-stage img").evaluate((image) => {
          const photo = image.getBoundingClientRect();
          const frame = image.parentElement.getBoundingClientRect();
          return [photo.left - frame.left, photo.top - frame.top, frame.right - photo.right, frame.bottom - photo.bottom];
        });
        for (const edge of edges) expect(edge, `${slug} photo containment at ${width}px`).toBeGreaterThanOrEqual(-1);
      }
    }
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const staticPage = await context.newPage();
      const response = await staticPage.goto(`http://127.0.0.1:4173${detail}`);
      expect(response.status()).toBe(200);
      await expect(staticPage.locator(".product-pack-size")).toHaveText(`Pack size: ${size}`);
    } finally { await context.close(); }
  });

  test(`${name} ${grade} retains its ${size} weight through URL fallback, enquiry and prepared email`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error" && /hydrat|Minified React error/i.test(message.text())) errors.push(message.text()); });
    for (const query of ["", `?pack=${size}`, "?pack=invalid"]) {
      await visit(page, `${detail}${query}`);
      await expect(page.locator(".product-pack-size")).toHaveText(`Pack size: ${size}`);
      await expect(page.getByRole("radio")).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}${detail}`);
      await expect(page.getByRole("link", { name: "Enquire About This Tea" })).toHaveAttribute("href", `/contact?product=${slug}&pack=${size}`);
    }
    await page.getByRole("link", { name: "Enquire About This Tea" }).click();
    await expect(page.getByLabel("Enquiry type")).toHaveValue("Retail purchase");
    const message = page.getByRole("textbox", { name: "Message", exact: true });
    const enquiry = `I would like to enquire about ${name} (${size}).`;
    await expect(message).toHaveValue(enquiry);
    await page.evaluate(() => {
      window.preparedSinglePackEmail = null;
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () { if (this.protocol === "mailto:") window.preparedSinglePackEmail = this.href; else click.call(this); };
    });
    await page.getByRole("textbox", { name: "Name", exact: true }).fill("Pack QA — ශ්‍රී ලංකා");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("buyer+single@example.com");
    await message.fill(`${enquiry}\nPlease share availability & details.`);
    await page.getByRole("button", { name: "Prepare Email" }).click();
    const prepared = new URL(await page.evaluate(() => window.preparedSinglePackEmail));
    expect(prepared.pathname).toBe("kudamalana.info@kudamalana.lk");
    expect(prepared.searchParams.get("subject")).toBe("Kudamalana Retail purchase");
    expect(prepared.searchParams.get("body")).toContain(`${enquiry}\nPlease share availability & details.`);
    expect(prepared.searchParams.get("body")).toContain("Pack QA — ශ්‍රී ලංකා");
    await page.goBack({ waitUntil: "networkidle" });
    await expect(page).toHaveURL(`${detail}?pack=invalid`);
    await expect(page.locator(".product-pack-size")).toHaveText(`Pack size: ${size}`);
    expect(errors).toEqual([]);
  });
}
