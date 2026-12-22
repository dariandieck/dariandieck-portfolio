import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App, currentPage } from "./App";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App firstPath={currentPage()} />
  </StrictMode>
);

// Only the build writes the page into the HTML, the dev server does not.
if (root.childElementCount > 0) hydrateRoot(root, app);
else createRoot(root).render(app);
