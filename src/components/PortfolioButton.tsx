import type { MouseEvent } from "react";
import { pageTransition } from "../lib/pageTransition";
import "./PortfolioButton.css";

const PATH = "/portfolio";

export function PortfolioButton({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  function handleClick(event: MouseEvent) {
    // Leave "open in new tab" and the like to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void pageTransition(() => navigate(PATH));
  }

  return (
    <a className="portfolio-button" href={PATH} onClick={handleClick}>
      My Portfolio
    </a>
  );
}
