import { PageLink } from "./PageLink";
import "./BackArrow.css";

export function BackArrow({ navigate }: { navigate: (path: string) => void }) {
  return (
    <nav>
      <PageLink
        className="back-arrow"
        to="/"
        navigate={navigate}
        back
        aria-label="Back to the start page"
      >
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M28 16H5M14 6L4 16L14 26" />
        </svg>
      </PageLink>
    </nav>
  );
}
