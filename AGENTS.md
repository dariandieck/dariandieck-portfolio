# dariandieck.com

## Goal
- Personal portfolio / business card website at `dariandieck.com`, hosted on Cloudflare.

## Status
- Done: minimal setup (Vite, React, TypeScript), start page with name, study program, a short text, build hash and theme switch; `/portfolio` lists the projects; scrolling on at the end of the start page leads to it, and back at its top; unknown addresses get a 404 page; `dariandieck.com` serves this repo
- Open: photo on the right half of the start page; LinkedIn profile, as soon as it exists: add its address to `sameAs` in `src/data/person.ts`

## Decisions & Rules
- Deploy by push to `main` via Workers Builds, instead of manual `wrangler deploy`.
- Workers with static assets, no Worker code.
- Custom domain is managed in the Cloudflare dashboard, not in `wrangler.jsonc`.
- Keep it minimal: no Vite/React template boilerplate.
- No license, all rights reserved (noted in the README), instead of MIT, because others should not copy the site.
- Fonts: Instrument Serif (headings) and Raleway (text), self-hosted instead of the Google Fonts CDN, because of visitor privacy. `src/fonts` holds smaller copies without hinting, but with every character, made from the `@fontsource` packages by `npm run fonts` (`scripts/fonts.py` with uv, which installs fontTools itself), only run by hand, never in the build. `index.html` preloads them. Raleway's license reserves its name, so inside the files it is called DD Sans.
- Projects come from `src/data/projects.json`. `npm run projects` writes it from the GitHub API and is only run by hand, never in the build.
- Edit `projects.json` freely: `scripts/projects.github.json` holds the last values from GitHub, and a field that differs from it counts as edited and is never overwritten. Do not edit that file. `order` sets the position on the page, lowest first. To hide a project set `include` to `false`; a deleted entry comes back.
- Design: split screen, black and white only, no accent color. The one exception is the terminal: green for the user and blue for paths, as in bash. The theme follows the system until the visitor uses the switch.
- Logo: white DD in Instrument Serif on a black square (`public/`), instead of a single D. `favicon.svg` is the original, `favicon.ico` (older browsers) and `apple-touch-icon.png` (more margin) are made from the same shape, so a change concerns all three.
- Preview for shared links: `public/og.png` is the same for all pages, title and description are not.
- Terminal (`src/terminal/`): a homemade shell, no real Linux and no library. Its directories are the pages, and the current directory is the URL, so a new page also needs an entry in `files.ts`. Projects come from `projects.json`. The git commands show the history from build time (`scripts/git-history.ts`), so commit messages and the names of pushed branches are public.
- Terminal commands: the list of `help` has 12 lines, as many as fit into the window, so a new visible command replaces another one. All others are hidden there, but Tab completes them and `hidden` lists their names. Do not mention `hidden` in the README, visitors should find it themselves. The terminal itself loads when the page is complete and the browser idle, so it never slows down the page. Effects on the page (`effects/`) and programs that take over the window (`programs/`) are only loaded when somebody starts them. Load such files in the handler with a `catch`, not with `lazy`: after a deploy the old files are gone, and `lazy` would empty the whole page. `say` only uses voices of the device, because others send the text to a server. `uname` and `neofetch` read the browser (`system.ts`) only when somebody types them, only to show it, never to send or store it.
- Page change: the new page slides over the old one with the View Transitions API, instead of a cover in the text color passing twice. Browsers without it change at once.
- Scrolling between start page and portfolio (`src/lib/scrollPast.ts`): starts the page change after a threshold, instead of putting both pages below each other. A click on the hint does the same. On the way up only a new movement at the top counts, so a quick scroll to the top does not leave the page.
- End of the portfolio (`src/lib/bounceAtEnd.ts`, `src/components/BouncyEnd.tsx`): the page stops at "Back to top" as usual. Only about 15 notches of further scrolling bring in "you have reached the end", as a surprise, so there is no hint before. From then on the page bounces, from the 4th time on the notes change, and the last one has a button for the terminal. All of it goes away when it is out of view. With a finger the page scrolls to the note after letting go, instead of the jump hidden by a `transform`, because that flickers in Safari on the iPhone.
- The build writes the finished pages into the HTML (`scripts/prerender.ts`) and React takes them over in the browser, instead of an empty `root`, because many AI crawlers do not run JavaScript. So components must not read `location`, `document` or `window` while rendering, only in effects and handlers. The dev server does not prerender, check with `npm run build` and `npx wrangler dev`.
- The description of the start page is also its visible text and part of `about.txt` in the terminal, so all of them are changed in `src/data/pages.ts`. Descriptions stay below about 160 characters, search engines cut off the rest.
- `sitemap.xml`, canonical address and `og:url` come from `url` in `src/data/pages.ts`, written by the build. The 404 page has none.
- Structured data: `src/data/person.ts` describes the user as `Person` (JSON-LD), only on the start page. Every public profile belongs into `sameAs`.
- Markup: the element that fits the meaning (`nav`, `article`, `time`, lists), instead of `div` and `span`, for search engines and screen readers. Only where none fits, for example the game board of snake or colored parts of the prompt in the terminal, they stay. Commas between list items and decoration come from CSS.
- Pages are picked by path in `src/App.tsx`, instead of a router library. A new page also needs an entry in `src/data/pages.ts` with its title, description and `url`, otherwise Cloudflare answers with a 404 (`404-page` instead of `single-page-application`, because that sent status 200 for every address).
