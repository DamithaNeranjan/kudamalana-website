import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { products } from "../src/data/siteData.js";

const manifest = JSON.parse(await readFile("src/data/imageManifest.json", "utf8"));
const report = [];
for (const product of products) {
  const packs = product.images.filter((image) => image.packSize);
  assert.equal(new Set(packs.map((image) => image.packSize)).size, packs.length, `${product.slug}: duplicate pack-size labels`);
  if (packs.length) assert.ok(product.images[0].packSize, `${product.slug}: the default image must identify its pack size`);
  for (const image of product.images) {
    assert.ok(image.alt?.trim(), `${product.slug}: missing alt text`);
    assert.ok(manifest[image.src], `${product.slug}: source is absent from the image manifest`);
  }
}
for (const [source, image] of Object.entries(manifest)) {
  // Factory/header variants come directly from PNG masters, as in the optimizer.
  const primaryPath = /^\/(factory-ai|header-art)\//.test(source)
    ? `assets${source.replace(/\.[^.]+$/, ".png")}` : `public${source}`;
  const primary = await readFile(primaryPath);
  assert.equal(image.sourceHash, createHash("sha256").update(primary).digest("hex"), `${source}: source changed; run npm run images:optimize and rebuild`);
  const master = await readFile(`public${source}`);
  const metadata = await sharp(master).metadata();
  assert.equal(image.width, metadata.width, `${source}: stale intrinsic width`);
  assert.equal(image.height, metadata.height, `${source}: stale intrinsic height`);
  const variants = image.srcSet.split(", ").map((entry) => {
    const [src, descriptor] = entry.split(" ");
    assert.match(descriptor, /^\d+w$/, `${source}: invalid srcset descriptor`);
    return { src, width: Number(descriptor.slice(0, -1)) };
  });
  assert.ok(variants.some(({ src }) => src === image.src), `${source}: fallback must be one of its variants`);
  assert.equal(new Set(variants.map(({ width }) => width)).size, variants.length, `${source}: duplicate widths`);
  const files = [];
  for (const variant of variants) {
    const buffer = await readFile(`public${variant.src}`);
    const built = await readFile(`dist${variant.src}`);
    assert.ok(buffer.equals(built), `${variant.src}: build differs from the public asset`);
    const optimized = await sharp(buffer).metadata();
    assert.equal(optimized.format, "webp", `${variant.src}: expected WebP`);
    assert.equal(optimized.width, variant.width, `${variant.src}: incorrect width descriptor`);
    assert.ok(optimized.width <= metadata.width, `${variant.src}: source was enlarged`);
    assert.ok(Math.abs(optimized.height - metadata.height * optimized.width / metadata.width) <= 1, `${variant.src}: aspect ratio changed`);
    const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 10);
    assert.ok(variant.src.endsWith(`-${variant.width}-${hash}.webp`), `${variant.src}: stale content hash`);
    files.push({ width: optimized.width, bytes: buffer.length });
  }
  report.push({ source, originalBytes: master.length, variants: files });
}
const previewBytes = report.reduce((total, item) => total + (item.variants.find(({ width }) => width >= 640) || item.variants.at(-1)).bytes, 0);
const originalBytes = report.reduce((total, item) => total + item.originalBytes, 0);
const summary = { sources: report.length, variants: report.reduce((total, item) => total + item.variants.length, 0), originalBytes, previewBytes, previewReductionPercent: Math.round((1 - previewBytes / originalBytes) * 100) };
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify({ summary, images: report }, null, 2) + "\n");
console.log(`Image checks passed: ${summary.sources} sources, ${summary.variants} hashed WebP variants, matching production assets and aspect ratios. 640px previews are ${summary.previewReductionPercent}% smaller than public masters.`);
