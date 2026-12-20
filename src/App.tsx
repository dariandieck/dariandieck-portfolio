import { useEffect, useState } from "react";
import { ThemeToggle } from "./components/ThemeToggle";
import { Home } from "./pages/Home";
import { Portfolio } from "./pages/Portfolio";

export function App() {
  const [path, setPath] = useState(location.pathname);

  // The browser's back and forward buttons.
  useEffect(() => {
    const update = () => setPath(location.pathname);
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);

  function navigate(to: string) {
    history.pushState(null, "", to);
    setPath(to);
    scrollTo(0, 0);
  }

  return (
    <>
      <ThemeToggle />
      {path.replace(/\/$/, "") === "/portfolio" ? (
        <Portfolio navigate={navigate} />
      ) : (
        <Home navigate={navigate} />
      )}
    </>
  );
}
