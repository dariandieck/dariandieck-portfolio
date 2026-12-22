import { BackArrow } from "../components/BackArrow";
import { BouncyEnd } from "../components/BouncyEnd";
import { Project } from "../components/Project";
import { ScrollHint } from "../components/ScrollHint";
import { projects } from "../data/projects.ts";
import "./Portfolio.css";

function scrollToTop() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
}

type Props = {
  navigate: (path: string) => void;
  openTerminal: () => void;
};

export function Portfolio({ navigate, openTerminal }: Props) {
  return (
    <>
      <BackArrow navigate={navigate} />
      <BouncyEnd className="portfolio" openTerminal={openTerminal}>
        <section className="content" aria-labelledby="portfolio-title">
          <header>
            <h1 id="portfolio-title">portfolio</h1>
            <a
              className="github-link"
              href="https://github.com/dariandieck"
              target="_blank"
              rel="noreferrer"
            >
              github
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 12L12 4M5.5 4H12V10.5" />
              </svg>
            </a>
          </header>
          <ul>
            {projects.map((project) => (
              <Project key={project.repo} project={project} />
            ))}
          </ul>
          <footer>
            <button className="top-link" type="button" onClick={scrollToTop}>
              Back to top
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 14V3M3.5 7.5L8 3L12.5 7.5" />
              </svg>
            </button>
          </footer>
        </section>
      </BouncyEnd>
      <ScrollHint direction="up" to="/" navigate={navigate}>
        scroll up to go back
      </ScrollHint>
    </>
  );
}
