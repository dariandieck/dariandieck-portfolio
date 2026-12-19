// Replaced at build time, see vite.config.ts.
declare const __COMMIT_HASH__: string;

export function App() {
  return (
    <main>
      <header>
        <h1>Welcome.</h1>
        <p>{__COMMIT_HASH__}</p>
      </header>
      <p className="project">
        Take a look at RustyTouchDeck:{" "}
        <a href="https://github.com/dariandieck/RustyTouchDeck">
          https://github.com/dariandieck/
          <wbr />
          RustyTouchDeck
        </a>
      </p>
    </main>
  );
}
