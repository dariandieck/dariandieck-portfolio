# dariandieck.com

## Goal
- Personal portfolio / business card website at `dariandieck.com`, hosted on Cloudflare.

## Status
- Done: minimal setup (Vite, React, TypeScript), single page with centered "Welcome.", the short commit hash and a link to RustyTouchDeck; `dariandieck.com` serves this repo
- Open: portfolio content and design

## Decisions & Rules
- Deploy by push to `main` via Workers Builds, instead of manual `wrangler deploy`.
- Workers with static assets, no Worker code.
- Custom domain is managed in the Cloudflare dashboard, not in `wrangler.jsonc`.
- Keep it minimal: no Vite/React template boilerplate.
- Font: Instrument Serif, self-hosted via `@fontsource`, instead of the Google Fonts CDN, because of visitor privacy.
- Projects come from the GitHub API at build time (`github.ts`), instead of in the visitor's browser, because of visitor privacy. Forks and archived repos are left out. If the API call fails, the build fails and the old site stays live.
- `GITHUB_TOKEN` is optional and set as a build secret in the Cloudflare dashboard (Settings > Build > Build variables and secrets), never in the repo. An expired token makes the build fail with a 401.
