import { chromium } from "@playwright/test";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { routes, widths, routeName, revealPage, inspectLayout } from "../tests/site-helpers.js";

const stage = process.argv[2] || "updated";
if (!["baseline", "updated"].includes(stage)) throw new Error("Use baseline or updated");
const strictContent = process.argv.slice(3).includes("--strict-content");
const directory = `qa-artifacts/${stage}`;
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ baseURL: "http://127.0.0.1:4173", reducedMotion: "reduce" });
await page.route("https://www.google.com/maps**", (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Map test placeholder</title>" }));
const report = [];
const contentChanges = [];
try {
  for (const route of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await revealPage(page);
      const layout = await inspectLayout(page);
      report.push({ route, ...layout });
      if ([320, 768, 1440].includes(width)) {
        await page.screenshot({ path: `${directory}/${routeName(route)}-${width}.png`, fullPage: true });
      }
    }
    const content = await page.locator("body").innerText();
    await writeFile(`${directory}/${routeName(route)}.txt`, content);
    if (stage === "updated") {
      try {
        const baseline = await readFile(`qa-artifacts/baseline/${routeName(route)}.txt`, "utf8");
        if (content !== baseline) contentChanges.push({ route, kind: "modified" });
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        contentChanges.push({ route, kind: "added" });
      }
    }
    console.log(`${stage}: ${route}`);
  }
  await writeFile(`${directory}/layout.json`, JSON.stringify(report, null, 2));
  if (stage === "updated") {
    const current = new Set(routes.map((route) => `${routeName(route)}.txt`));
    const previous = await readdir("qa-artifacts/baseline").catch((error) => { if (error.code === "ENOENT") return []; throw error; });
    for (const file of previous.filter((file) => file.endsWith(".txt") && !current.has(file))) contentChanges.push({ baselineFile: file, kind: "removed" });
    await writeFile(`${directory}/content-changes.json`, JSON.stringify(contentChanges, null, 2));
  }
  const failures = report.filter((item) => item.scrollWidth > item.width + 1 || item.clippedText.length || item.brokenImages.length);
  console.log(JSON.stringify({ cases: report.length, failures, contentChanges }, null, 2));
  if (failures.length || (strictContent && contentChanges.length)) process.exitCode = 1;
} finally {
  await browser.close();
}
