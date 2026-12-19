# dariandieck.com

## Goal
- Personal portfolio / business card website at `dariandieck.com`, hosted on Cloudflare.

## Status
- Done: minimal setup (Vite, React, TypeScript), single page showing "Welcome."
- In progress: connect the GitHub repo to Cloudflare Workers Builds
- Open: move `dariandieck.com` from the existing "Welcome" site to this Worker; portfolio content and design

## Decisions & Rules
- Deploy by push to `main` via Workers Builds, instead of manual `wrangler deploy`.
- Workers with static assets, no Worker code.
- Custom domain is managed in the Cloudflare dashboard, not in `wrangler.jsonc`.
- Keep it minimal: no Vite/React template boilerplate.
