// Writes the finished pages into the HTML, for crawlers that do not run
// JavaScript. In the browser React takes over what is there.

import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build, type Plugin } from "vite";
import { pages } from "../src/data/pages.ts";

const HEAD = "<!--head-->";
const BODY = "<!--page-->";
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter(({ url }) => url)
  .map(({ url }) => `  <url><loc>${url}</loc></url>`)
  .join("\n")}
</urlset>
`;
// Inside node_modules, so the code in there finds React.
const OUT_DIR = resolve("node_modules/.prerender");

type Renderer = typeof import("../src/prerender.tsx");

// The components are TypeScript and import CSS, so Node cannot load them as they
// are.
async function loadRenderer(define: Record<string, string>) {
  await build({
    configFile: false,
    logLevel: "warn",
    define,
    build: {
      ssr: "src/prerender.tsx",
      outDir: OUT_DIR,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: { output: { entryFileNames: "prerender.mjs" } },
    },
  });
  const file = pathToFileURL(resolve(OUT_DIR, "prerender.mjs"));
  return (await import(file.href)) as Renderer;
}

export function prerender(define: Record<string, string>): Plugin {
  return {
    name: "prerender",
    apply: "build",
    enforce: "post", // index.html has to be in the bundle already.
    async generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (index?.type !== "asset") throw new Error("index.html is missing");
      const template = String(index.source);
      for (const mark of [HEAD, BODY]) {
        if (!template.includes(mark)) throw new Error(`${mark} is missing`);
      }
      try {
        const { renderHead, renderPage } = await loadRenderer(define);
        for (const page of pages) {
          const source = template
            .replace(HEAD, () => renderHead(page))
            .replace(BODY, () => renderPage(page));
          if (page.file === "index.html") index.source = source;
          else this.emitFile({ type: "asset", fileName: page.file, source });
        }
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: SITEMAP,
        });
      } finally {
        await rm(OUT_DIR, { recursive: true, force: true });
      }
    },
  };
}
