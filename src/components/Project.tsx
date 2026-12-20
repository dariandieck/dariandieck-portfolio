import type { Project as ProjectData } from "../data/projects.ts";
import "./Project.css";

const monthFormat = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function Project({ project }: { project: ProjectData }) {
  const start = monthFormat.format(new Date(project.createdAt));
  const end = monthFormat.format(new Date(project.updatedAt));

  return (
    <li className="project">
      <h2>{project.name}</h2>
      <div>
        {project.description && <p>{project.description}</p>}
        {project.collaborators.length > 0 && (
          <p>Together with {project.collaborators.join(", ")}.</p>
        )}
        <p className="technologies">{project.technologies.join(", ")}</p>
        <p className="muted">{start === end ? start : `${start} to ${end}`}</p>
        {project.keywords.length > 0 && (
          <p className="muted">{project.keywords.join(", ")}</p>
        )}
        <p className="links">
          {project.website && (
            <a href={project.website}>{new URL(project.website).host}</a>
          )}
          {project.sourceCode && (
            <a
              href={project.sourceCode}
              aria-label={`${project.name} source code`}
            >
              Source code
            </a>
          )}
        </p>
      </div>
    </li>
  );
}
