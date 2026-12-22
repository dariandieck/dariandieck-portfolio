import { BackArrow } from "../components/BackArrow";
import "./NotFound.css";

export function NotFound({ navigate }: { navigate: (path: string) => void }) {
  return (
    <>
      <BackArrow navigate={navigate} />
      <main className="not-found">
        <h1>404</h1>
        <p>This page does not exist.</p>
      </main>
    </>
  );
}
