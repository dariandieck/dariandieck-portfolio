import type { Project as ProjectData } from "../data/projects.ts";
import "./Project.css";

const monthFormat = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const Month = ({ date }: { date: string }) => (
  <time dateTime={date}>{monthFormat.format(new Date(date))}</time>
);

const Items = ({ className, items }: { className: string; items: string[] }) => (
  <ul className={className}>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

export function Project({ project }: { project: ProjectData }) {
  const { createdAt, updatedAt } = project;
  const sameMonth = createdAt.slice(0, 7) === updatedAt.slice(0, 7);

  return (
    <li>
      <article className="project">
        <h2>{project.name}</h2>
        {project.description && <p>{project.description}</p>}
        {project.collaborators.length > 0 && (
          <p>Together with {project.collaborators.join(", ")}.</p>
        )}
        <Items className="technologies" items={project.technologies} />
        <p className="muted">
          <Month date={createdAt} />
          {!sameMonth && (
            <>
              {" to "}
              <Month date={updatedAt} />
            </>
          )}
        </p>
        {project.keywords.length > 0 && (
          <Items className="keywords muted" items={project.keywords} />
        )}
        <ul className="links">
          {project.website && (
            <li>
              <a href={project.website}>{new URL(project.website).host}</a>
            </li>
          )}
          {project.sourceCode && (
            <li>
              <a
                href={project.sourceCode}
                aria-label={`${project.name} source code`}
              >
                Source code
              </a>
            </li>
          )}
        </ul>
      </article>
    </li>
  );
}
