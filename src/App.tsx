import { lazy, Suspense, useEffect, useState } from "react";
import { ThemeToggle } from "./components/ThemeToggle";
import { useTheme } from "./lib/useTheme";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Portfolio } from "./pages/Portfolio";

// Only loaded when somebody opens it.
const Terminal = lazy(async () => ({
  default: (await import("./terminal/Terminal")).Terminal,
}));

const currentPage = () => location.pathname.replace(/\/$/, "") || "/";

export function App() {
  const [path, setPath] = useState(currentPage);
  const [theme, setTheme] = useTheme();
  const [terminalOpen, setTerminalOpen] = useState(false);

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
