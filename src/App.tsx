// Replaced at build time, see vite.config.ts.
declare const __COMMIT_HASH__: string;

export function App() {
  return (
    <main>
      <h1>Welcome.</h1>
      <p>{__COMMIT_HASH__}</p>
    </main>
  );
}
