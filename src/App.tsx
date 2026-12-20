import { Project } from "./components/Project";
import type { Repo } from "./lib/github.ts";

// Replaced at build time, see vite.config.ts.
declare const __COMMIT_HASH__: string;
declare const __REPOS__: Repo[];

export function App() {
  return (
    <>
      <header>
        <h1>Darian Dieck</h1>
      </header>
      <main>
        <h2>Projects</h2>
        <ul>
          {__REPOS__.map((repo) => (
            <Project key={repo.url} repo={repo} />
          ))}
        </ul>
      </main>
      <footer>
        <a href="https://github.com/dariandieck">github.com/dariandieck</a>
        <span>Version {__COMMIT_HASH__}</span>
      </footer>
    </>
  );
}
