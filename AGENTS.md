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
