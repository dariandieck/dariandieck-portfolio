import { BackArrow } from "../components/BackArrow";
import { Project } from "../components/Project";
import { projects } from "../data/projects.ts";
import "./Portfolio.css";

export function Portfolio({ navigate }: { navigate: (path: string) => void }) {
  return (
    <main className="portfolio">
      <BackArrow navigate={navigate} />
      <header>
        <h1>portfolio</h1>
        <a
          className="github-link"
          href="https://github.com/dariandieck"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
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
    </main>
  );
}
