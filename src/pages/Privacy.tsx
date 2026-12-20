import { BackArrow } from "../components/BackArrow";
import "./Legal.css";

// Placeholder until the text is written.
export function Privacy({ navigate }: { navigate: (path: string) => void }) {
  return (
    <main className="legal">
      <BackArrow navigate={navigate} />
      <h1>privacy policy</h1>
      <div className="legal-text">
        <h2>Controller</h2>
        <p>Coming soon.</p>
        <h2>Hosting</h2>
        <p>Coming soon.</p>
        <h2>Fonts</h2>
        <p>Coming soon.</p>
        <h2>Local storage</h2>
        <p>Coming soon.</p>
        <h2>Your rights</h2>
        <p>Coming soon.</p>
      </div>
    </main>
  );
}
