import { Project } from "../components/Project";
import { projects } from "../data/projects.ts";
import "./Portfolio.css";

export function Portfolio() {
  return (
    <main className="portfolio">
      <h1>portfolio</h1>
      <ul>
        {projects.map((project) => (
          <Project key={project.repo} project={project} />
        ))}
      </ul>
    </main>
  );
}
