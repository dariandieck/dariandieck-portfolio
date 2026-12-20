import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { git, readGitHistory } from "./scripts/git-history.ts";

// The latest commit on main: Cloudflare Workers Builds provides the SHA, local
// builds read what was last fetched from GitHub.
const commitSha =
  process.env.WORKERS_CI_COMMIT_SHA ?? git("rev-parse", "origin/main");

// Cloudflare only answers with status 200 if there is a file for the address, and
// sends 404.html for all others. src/App.tsx picks the page, so every file is a
// copy of index.html.
const PAGES = ["portfolio", "imprint", "privacy", "404"];

const pageFiles: Plugin = {
  name: "page-files",
  enforce: "post", // index.html has to be in the bundle already.
  generateBundle(_, bundle) {
    const index = bundle["index.html"];
    if (index?.type !== "asset") throw new Error("index.html is missing");
    for (const page of PAGES) {
      this.emitFile({
        type: "asset",
        fileName: `${page}.html`,
        source: index.source,
      });
    }
  },
};

export default defineConfig({
  plugins: [react(), pageFiles],
  define: {
    __COMMIT_HASH__: JSON.stringify(commitSha.slice(0, 7)),
    __GIT_HISTORY__: JSON.stringify(readGitHistory(commitSha)),
  },
});
