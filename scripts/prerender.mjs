import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { createServer } from "vite";
import { getPageMetadata, indexablePaths, SITE_ORIGIN } from "../src/data/seo.js";
import { createApacheConfig } from "./cpanel-config.mjs";

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const output = resolve("dist");
const template = await readFile(resolve(output, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) throw new Error("Expected an empty application root in the Vite build");
const server = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true } });
try {
  const { renderPage } = await server.ssrLoadModule("/src/entry-server.jsx");
  for (const pathname of [...indexablePaths, "/404.html"]) {
    const metadata = getPageMetadata(pathname);
    const head = `<meta name="robots" content="${metadata.robots}" />${metadata.canonical ? `\n    <link rel="canonical" href="${escapeHtml(metadata.canonical)}" />` : ""}`;
    const html = template
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(metadata.title)}</title>`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*("\s*\/?>)/, (_, prefix, suffix) => `${prefix}${escapeHtml(metadata.description)}${suffix}`)
      .replace("</head>", `    ${head}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${renderPage(pathname)}</div>`);
    const file = resolve(output, pathname === "/" ? "index.html" : pathname === "/404.html" ? "404.html" : `${pathname.slice(1)}.html`);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexablePaths.map((path) => `  <url><loc>${escapeHtml(`${SITE_ORIGIN}${path}`)}</loc></url>`).join("\n")}\n</urlset>\n`;
  await writeFile(resolve(output, "sitemap.xml"), sitemap);
  await writeFile(resolve(output, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
  await writeFile(resolve(output, ".htaccess"), createApacheConfig());
  console.log(`Pre-rendered ${indexablePaths.length} pages and a noindex error page; generated sitemap, robots.txt, and cPanel rules.`);
} finally {
  await server.close();
}
