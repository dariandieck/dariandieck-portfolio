import { type ComponentType, useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./components/ThemeToggle";
import { findPage } from "./data/pages.ts";
import { useTheme } from "./lib/useTheme";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { Portfolio } from "./pages/Portfolio";
import type { TerminalProps } from "./terminal/Terminal";

const loadTerminal = () => import("./terminal/Terminal");

// Gets the terminal ready before somebody opens it, but only after the page has
// loaded completely and when the browser has nothing else to do.
function preloadTerminal() {
  // If it fails, opening the terminal tries again.
  const load = () => void loadTerminal().catch(() => {});
  // Safari does not know when it is idle.
  if ("requestIdleCallback" in window) requestIdleCallback(load);
  else setTimeout(load, 1000);
}

export const currentPage = () => location.pathname.replace(/\/$/, "") || "/";

// The build has no address bar, so the first page comes from outside.
export function App({ firstPath }: { firstPath: string }) {
  const [path, setPath] = useState(firstPath);
  const [theme, setTheme] = useTheme();
  const [Terminal, setTerminal] =
    useState<ComponentType<TerminalProps> | null>(null);
  const terminalWanted = useRef(false);

  useEffect(() => {
    if (document.readyState === "complete") return preloadTerminal();
    addEventListener("load", preloadTerminal, { once: true });
    return () => removeEventListener("load", preloadTerminal);
  }, []);

  useEffect(() => {
    document.title = findPage(path).title;
  }, [path]);

  // The browser's back and forward buttons.
  useEffect(() => {
    const update = () => setPath(currentPage());
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);

  // Not with lazy from React: that empties the whole page if the file is gone,
  // for example after a new version of the site went online.
  async function openTerminal() {
    terminalWanted.current = true;
    try {
      const loaded = await loadTerminal();
      if (terminalWanted.current) setTerminal(() => loaded.Terminal);
    } catch (error) {
      terminalWanted.current = false;
      console.error("The terminal could not be loaded.", error);
    }
  }

  function closeTerminal() {
    terminalWanted.current = false;
    setTerminal(null);
  }

  // Ctrl+Alt+T as on Linux, or Ctrl and the key left of the 1 as in VS Code.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const { ctrlKey, altKey, shiftKey, metaKey, code } = event;
      if (!ctrlKey || shiftKey || metaKey || event.repeat) return;
      if (code !== (altKey ? "KeyT" : "Backquote")) return;
      event.preventDefault();
      if (terminalWanted.current) closeTerminal();
      else void openTerminal();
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
          openTerminal={() => void openTerminal()}
        />
      ) : path === "/portfolio" ? (
        <Portfolio
          navigate={navigate}
          openTerminal={() => void openTerminal()}
        />
      ) : (
        <NotFound navigate={navigate} />
      )}
      {Terminal && (
        <Terminal
          path={path}
          navigate={navigate}
          theme={theme}
          setTheme={setTheme}
          close={closeTerminal}
        />
      )}
    </>
  );
}
