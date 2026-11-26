import { readFile, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { defineConfig } from "vite";
import { indexablePaths } from "./src/data/seo.js";

// Match the generated cPanel route/status policy in local production previews.
// The deployed host uses dist/.htaccess, not this development middleware.
export default defineConfig({
  plugins: [{
    name: "static-page-preview",
    configurePreviewServer(server) {
      const output = resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use(async (request, response, next) => {
        try {
          const url = new URL(request.url, "http://preview.local");
          const path = decodeURIComponent(url.pathname);
          const normalized = (path === "/index.html" ? "/" : path.replace(/\.html$/, "").replace(/\/+$/, "")) || "/";
          if (indexablePaths.includes(normalized)) {
            if (path !== normalized) {
              response.writeHead(301, { Location: normalized + url.search });
              response.end();
              return;
            }
            const file = resolve(output, normalized === "/" ? "index.html" : `${normalized.slice(1)}.html`);
            response.setHeader("Content-Type", "text/html; charset=utf-8");
            response.end(request.method === "HEAD" ? undefined : await readFile(file));
            return;
          }
          const file = resolve(output, `.${path}`);
          if (file.startsWith(output + sep) && !path.split("/").some((part) => part.startsWith(".")) && (await stat(file).catch(() => null))?.isFile()) {
            next();
            return;
          }
          response.writeHead(404, { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, follow" });
          response.end(request.method === "HEAD" ? undefined : await readFile(resolve(output, "404.html")));
        } catch (error) {
          next(error);
        }
      });
    }
  }]
});
