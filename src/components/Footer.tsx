import { PageLink } from "./PageLink";
import "./Footer.css";

export function Footer({ navigate }: { navigate: (path: string) => void }) {
  return (
    <footer className="site-footer">
      <span className="footer-zone">
        <PageLink to="/imprint" navigate={navigate}>
          imprint
        </PageLink>
      </span>
      <span className="footer-zone">
        <PageLink to="/privacy" navigate={navigate}>
          privacy policy
        </PageLink>
      </span>
    </footer>
  );
}
