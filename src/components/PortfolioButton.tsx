import { PageLink } from "./PageLink";
import "./PortfolioButton.css";

export function PortfolioButton({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <PageLink className="portfolio-button" to="/portfolio" navigate={navigate}>
      My Portfolio
    </PageLink>
  );
}
