// Writes the finished pages into the HTML, for crawlers that do not run
// JavaScript. In the browser React takes over what is there.

import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build, type Plugin } from "vite";

// Cloudflare only answers with status 200 if there is a file for the address, and
// sends 404.html for all others.
const PAGES = [
  { path: "/", file: "index.html" },
  { path: "/portfolio", file: "portfolio.html" },
  { path: "/404", file: "404.html" },
];

const BODY = "<!--page-->";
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
      if (!template.includes(BODY)) throw new Error(`${BODY} is missing`);
      try {
        const { renderPage } = await loadRenderer(define);
        for (const { path, file } of PAGES) {
          const source = template.replace(BODY, () => renderPage(path));
          if (file === "index.html") index.source = source;
          else this.emitFile({ type: "asset", fileName: file, source });
        }
      } finally {
        await rm(OUT_DIR, { recursive: true, force: true });
      }
    },
  };
}
