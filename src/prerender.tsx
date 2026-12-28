import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./App";
import type { Page } from "./data/pages.ts";
import { person } from "./data/person.ts";
import { website } from "./data/website.ts";

// Only runs in the build, see scripts/prerender.ts.
export const renderPage = ({ path }: Page) =>
  renderToString(
    <StrictMode>
      <App firstPath={path} />
    </StrictMode>,
  );

// What differs from page to page in the head, the rest is in index.html.
export const renderHead = ({ path, url, title, description }: Page) =>
  renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {url && <link rel="canonical" href={url} />}
      {url && <meta property="og:url" content={url} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {path === "/" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([website, person]) }}
        />
      )}
    </>,
  );
