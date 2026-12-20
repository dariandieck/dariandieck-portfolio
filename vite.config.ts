import { execSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The latest commit on main: Cloudflare Workers Builds provides the SHA, local
// builds read what was last fetched from GitHub.
const commitSha =
  process.env.WORKERS_CI_COMMIT_SHA ??
  execSync("git rev-parse origin/main", { encoding: "utf8" });

export default defineConfig({
  plugins: [react()],
  define: { __COMMIT_HASH__: JSON.stringify(commitSha.slice(0, 7)) },
});
