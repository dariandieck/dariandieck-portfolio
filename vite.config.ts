import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { git, readGitHistory } from "./scripts/git-history.ts";
import { prerender } from "./scripts/prerender.ts";

// The latest commit on main: Cloudflare Workers Builds provides the SHA, local
// builds read what was last fetched from GitHub.
const commitSha =
  process.env.WORKERS_CI_COMMIT_SHA ?? git("rev-parse", "origin/main");

const define = {
  __COMMIT_HASH__: JSON.stringify(commitSha.slice(0, 7)),
  __GIT_HISTORY__: JSON.stringify(readGitHistory(commitSha)),
};

export default defineConfig({
  plugins: [react(), prerender(define)],
  define,
});
