import { BackArrow } from "../components/BackArrow";
import { Project } from "../components/Project";
import { projects } from "../data/projects.ts";
import "./Portfolio.css";

export function Portfolio({ navigate }: { navigate: (path: string) => void }) {
  return (
    <main className="portfolio">
      <BackArrow navigate={navigate} />
      <h1>portfolio</h1>
      <ul>
        {projects.map((project) => (
          <Project key={project.repo} project={project} />
        ))}
      </ul>
    </main>
  );
}
