# dariandieck.com

## Goal
- Personal portfolio / business card website at `dariandieck.com`, hosted on Cloudflare.

## Status
- Done: minimal setup (Vite, React, TypeScript), start page with name, study program, build hash and theme switch; `/portfolio` lists the projects; unknown addresses get a 404 page; `dariandieck.com` serves this repo; `/imprint` (English and German text) and a footer with imprint and privacy policy on every page
- Open: photo on the right half of the start page; text of the privacy policy (`/privacy` is a placeholder); language switch between English and German

## Decisions & Rules
- Deploy by push to `main` via Workers Builds, instead of manual `wrangler deploy`.
- Workers with static assets, no Worker code.
- Custom domain is managed in the Cloudflare dashboard, not in `wrangler.jsonc`.
- Keep it minimal: no Vite/React template boilerplate.
- No license, all rights reserved (noted in the README), instead of MIT, because others should not copy the site.
- Fonts: Instrument Serif (headings) and Raleway (text), self-hosted via `@fontsource`, instead of the Google Fonts CDN, because of visitor privacy.
- Projects come from `src/data/projects.json`. `npm run projects` writes it from the GitHub API and is only run by hand, never in the build.
- Edit `projects.json` freely: `scripts/projects.github.json` holds the last values from GitHub, and a field that differs from it counts as edited and is never overwritten. Do not edit that file. `order` sets the position on the page, lowest first. To hide a project set `include` to `false`; a deleted entry comes back.
- Design: split screen, black and white only, no accent color. The one exception is the terminal: green for the user and blue for paths, as in bash. The theme follows the system until the visitor uses the switch.
- Terminal (`src/terminal/`): a homemade shell, no real Linux and no library. Its directories are the pages, and the current directory is the URL, so a new page also needs an entry in `files.ts`. Projects come from `projects.json`. The git commands show the history from build time (`scripts/git-history.ts`), so commit messages and the names of pushed branches are public.
- Languages: English is served, German follows with a language switch. Texts with both languages keep them side by side in the page (see `src/pages/Imprint.tsx`), the served one is `language` in `src/lib/language.ts`. Addresses stay English (`/imprint`, `/privacy`) for both languages.
- Pages are picked by path in `src/App.tsx`, instead of a router library. A new page also needs an entry in `PAGES` in `vite.config.ts`, otherwise Cloudflare answers with a 404 (`404-page` instead of `single-page-application`, because that sent status 200 for every address).
