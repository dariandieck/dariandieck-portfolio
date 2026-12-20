import type { Repo } from "../lib/github.ts";
import "./Project.css";

const monthFormat = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function Project({ repo }: { repo: Repo }) {
  return (
    <li className="project">
      <h3>{repo.name}</h3>
      <div>
        {repo.description && <p>{repo.description}</p>}
        {repo.collaborator && <p>Together with {repo.collaborator}.</p>}
        <p className="meta">
          {repo.languages.length > 0 && (
            <>
              {repo.languages.join(", ")}
              <br />
            </>
          )}
          Updated {monthFormat.format(new Date(repo.pushedAt))}
        </p>
        <p className="links">
          {repo.homepage && (
            <a href={repo.homepage}>{new URL(repo.homepage).host}</a>
          )}
          <a href={repo.url} aria-label={`${repo.name} source code on GitHub`}>
            Source code
          </a>
        </p>
      </div>
    </li>
  );
}
