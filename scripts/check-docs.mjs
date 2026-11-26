import { execFileSync } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const { scripts } = JSON.parse(await readFile("package.json", "utf8"));
const requested = process.argv.slice(2);
const files = requested.length ? requested : execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", "*.md"], { encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean);
const failures = [];
let links = 0;
for (const file of files) {
  const text = await readFile(file, "utf8");
  // Examples inside fenced code blocks are not documentation hyperlinks.
  const prose = text.replace(/^\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, "");
  for (const match of prose.matchAll(/\]\((<[^>]+>|[^\s)]+)(?:\s+"[^"]*")?\)/g)) {
    const href = match[1].replace(/^<|>$/g, "");
    if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith("//")) continue;
    const target = decodeURIComponent(href.split(/[?#]/)[0]);
    if (!target) continue;
    const path = target.startsWith("/") ? resolve(`.${target}`) : resolve(dirname(file), target);
    try { await stat(path); links += 1; }
    catch { failures.push(`${file}: missing local link ${href}`); }
  }
  for (const match of text.matchAll(/\bnpm run ([a-z\d][a-z\d:._-]*)/gi)) {
    if (!Object.hasOwn(scripts, match[1])) failures.push(`${file}: unknown npm script ${match[1]}`);
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else console.log(`Documentation checks passed: ${files.length} Markdown files, ${links} local links, and documented npm scripts.`);
