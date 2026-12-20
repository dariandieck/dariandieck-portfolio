import { execSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { fetchRepos } from "./src/lib/github.ts";

// The latest commit on main: Cloudflare Workers Builds provides the SHA, local
// builds read what was last fetched from GitHub.
const commitSha =
  process.env.WORKERS_CI_COMMIT_SHA ??
  execSync("git rev-parse origin/main", { encoding: "utf8" });

export default defineConfig(async ({ isPreview }) => ({
  plugins: [react()],
  define: {
    __COMMIT_HASH__: JSON.stringify(commitSha.slice(0, 7)),
    // `vite preview` serves the finished build and needs no repos.
    __REPOS__: JSON.stringify(isPreview ? [] : await fetchRepos()),
  },
}));
