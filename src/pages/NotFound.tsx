import { BackArrow } from "../components/BackArrow";
import "./NotFound.css";

export function NotFound({ navigate }: { navigate: (path: string) => void }) {
  return (
    <main className="not-found">
      <BackArrow navigate={navigate} />
      <h1>404</h1>
      <p>This page does not exist.</p>
    </main>
  );
}
