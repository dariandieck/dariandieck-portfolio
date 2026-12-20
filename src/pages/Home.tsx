import "./Home.css";

// Replaced at build time, see vite.config.ts.
declare const __COMMIT_HASH__: string;

export function Home() {
  return (
    <main className="home">
      <div className="intro">
        <h1>Darian Dieck</h1>
        <p className="study">Dual study program @ DHBW Ravensburg</p>
        <p className="build">build {__COMMIT_HASH__}</p>
        <a className="button" href="/portfolio">
          My Portfolio
        </a>
      </div>
      {/* Placeholder until there is a photo. */}
      <div className="picture" />
    </main>
  );
}
