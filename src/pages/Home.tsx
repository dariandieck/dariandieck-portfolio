import { PortfolioButton } from "../components/PortfolioButton";
import { ScrollHint } from "../components/ScrollHint";
import { TerminalButton } from "../components/TerminalButton";
import { home } from "../data/pages.ts";
import "./Home.css";

type Props = {
  navigate: (path: string) => void;
  openTerminal: () => void;
};

export function Home({ navigate, openTerminal }: Props) {
  return (
    <>
      <main className="home">
        <header className="intro">
          <hgroup>
            <h1 data-terminal-avoid>Darian Dieck</h1>
            <p className="study">Dual study program @ DHBW Ravensburg</p>
            <p className="major">Data Science &amp; AI</p>
          </hgroup>
          <p className="about">{home.description}</p>
          <p className="build">build {__COMMIT_HASH__}</p>
          <nav className="actions" aria-label="Main">
            <PortfolioButton navigate={navigate} />
            <TerminalButton onClick={openTerminal} />
          </nav>
        </header>
        {/* Placeholder until there is a photo. */}
        <figure className="picture" aria-hidden="true" />
      </main>
      <ScrollHint direction="down" to="/portfolio" navigate={navigate}>
        scroll down to see my portfolio
      </ScrollHint>
    </>
  );
}
