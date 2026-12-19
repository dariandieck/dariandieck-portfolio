import { execSync } from "node:child_process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Cloudflare Workers Builds provides the SHA; local builds read it from git.
const commitSha =
  process.env.WORKERS_CI_COMMIT_SHA ??
  execSync("git rev-parse HEAD", { encoding: "utf8" });

export default defineConfig({
  plugins: [react()],
  define: { __COMMIT_HASH__: JSON.stringify(commitSha.slice(0, 7)) },
});
