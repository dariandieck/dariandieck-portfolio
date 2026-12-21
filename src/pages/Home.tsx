import { PortfolioButton } from "../components/PortfolioButton";
import { ScrollHint } from "../components/ScrollHint";
import { TerminalButton } from "../components/TerminalButton";
import "./Home.css";

type Props = {
  navigate: (path: string) => void;
  openTerminal: () => void;
};

export function Home({ navigate, openTerminal }: Props) {
  return (
    <main>
      <div className="home">
        <div className="intro">
          <h1 data-terminal-avoid>Darian Dieck</h1>
          <p className="study">Dual study program @ DHBW Ravensburg</p>
          <p className="build">build {__COMMIT_HASH__}</p>
          <div className="actions">
            <PortfolioButton navigate={navigate} />
            <TerminalButton onClick={openTerminal} />
          </div>
        </div>
        {/* Placeholder until there is a photo. */}
        <div className="picture" />
      </div>
      <ScrollHint direction="down" to="/portfolio" navigate={navigate}>
        scroll down to see my portfolio
      </ScrollHint>
    </main>
  );
}
