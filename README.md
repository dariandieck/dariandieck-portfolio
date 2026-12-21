# dariandieck.com

This is the code of my portfolio website, live at [dariandieck.com](https://dariandieck.com). The site is always a work in progress. Feel free to check it out!

## Repo structure

```
.
├── scripts/           # build helpers: project list from GitHub, git history, fonts
├── src/
│   ├── components/    # buttons, links, project entry
│   ├── data/          # projects.json
│   ├── fonts/         # Instrument Serif and Raleway without hinting
│   ├── lib/           # theme and page transition
│   ├── pages/         # start page, portfolio, 404
│   ├── terminal/      # the homemade built-in bash like shell
│   ├── App.tsx        # picks the page by path
│   └── main.tsx
├── AGENTS.md          # notes for coding agents
├── index.html
├── vite.config.ts
└── wrangler.jsonc     # Cloudflare Workers config
```

## Projects

The portfolio page lists the projects from `src/data/projects.json`. To get the latest state of my public GitHub repos, run:

```sh
npm run projects
```

It adds new repos at the end and updates the fields of known ones. What I edited by hand in `projects.json` stays, because `scripts/projects.github.json` remembers what GitHub sent last time. `order` sets the position on the page, and `include: false` hides a project. The build never calls GitHub.

## Fonts

`src/fonts` holds smaller copies of the fonts without hinting, made from the `@fontsource` packages. After changing a font, build them again with [uv](https://docs.astral.sh/uv/):

```sh
npm run fonts
```

uv brings Python and fontTools itself. The normal build does not need them.

## License

© 2026 Darian Dieck. All rights reserved.

The fonts in `src/fonts` are not mine: Instrument Serif and Raleway, under the [SIL Open Font License 1.1](https://openfontlicense.org).
