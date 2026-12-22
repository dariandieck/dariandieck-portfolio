import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./App";
import type { Page } from "./data/pages.ts";

// Only runs in the build, see scripts/prerender.ts.
export const renderPage = ({ path }: Page) =>
  renderToString(
    <StrictMode>
      <App firstPath={path} />
    </StrictMode>,
  );

// What differs from page to page in the head, the rest is in index.html.
export const renderHead = ({ title, description }: Page) =>
  renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
    </>,
  );
