import { lazy, Suspense, useEffect, useState } from "react";
import { ThemeToggle } from "./components/ThemeToggle";
import { useTheme } from "./lib/useTheme";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Portfolio } from "./pages/Portfolio";

const loadTerminal = () => import("./terminal/Terminal");
const Terminal = lazy(async () => ({
  default: (await loadTerminal()).Terminal,
}));

// Gets the terminal ready before somebody opens it, but only after the page has
// loaded completely and when the browser has nothing else to do.
function preloadTerminal() {
  // If it fails, opening the terminal tries again.
  const load = () => void loadTerminal().catch(() => {});
  // Safari does not know when it is idle.
  if ("requestIdleCallback" in window) requestIdleCallback(load);
  else setTimeout(load, 1000);
}

const currentPage = () => location.pathname.replace(/\/$/, "") || "/";

export function App() {
  const [path, setPath] = useState(currentPage);
  const [theme, setTheme] = useTheme();
  const [terminalOpen, setTerminalOpen] = useState(false);

  useEffect(() => {
    if (document.readyState === "complete") return preloadTerminal();
    addEventListener("load", preloadTerminal, { once: true });
    return () => removeEventListener("load", preloadTerminal);
  }, []);

  // The browser's back and forward buttons.
  useEffect(() => {
    const update = () => setPath(currentPage());
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);

  // Ctrl+Alt+T as on Linux, or Ctrl and the key left of the 1 as in VS Code.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const { ctrlKey, altKey, shiftKey, metaKey, code } = event;
      if (!ctrlKey || shiftKey || metaKey || event.repeat) return;
      if (code !== (altKey ? "KeyT" : "Backquote")) return;
      event.preventDefault();
      setTerminalOpen((open) => !open);
    }
    addEventListener("keydown", handleKeyDown);
    return () => removeEventListener("keydown", handleKeyDown);
  }, []);

  function navigate(to: string) {
    history.pushState(null, "", to);
    setPath(currentPage());
    scrollTo(0, 0);
  }

  return (
    <>
      <ThemeToggle theme={theme} setTheme={setTheme} />
      {path === "/" ? (
        <Home
          navigate={navigate}
          openTerminal={() => setTerminalOpen(true)}
        />
      ) : path === "/portfolio" ? (
        <Portfolio navigate={navigate} />
      ) : (
        <NotFound navigate={navigate} />
      )}
      {terminalOpen && (
        <Suspense>
          <Terminal
            path={path}
            navigate={navigate}
            theme={theme}
            setTheme={setTheme}
            close={() => setTerminalOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
