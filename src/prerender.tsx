import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";

// Only runs in the build, see scripts/prerender.ts.
export const renderPage = (path: string) =>
  renderToString(
    <StrictMode>
      <App firstPath={path} />
    </StrictMode>,
  );
