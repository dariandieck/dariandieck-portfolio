import { useLayoutEffect, useState } from "react";

export type Theme = "light" | "dark";

// The initial theme is set in index.html, before the first paint. The build does
// not know it, so it writes the light one and the browser corrects that.
export function useTheme() {
  const [theme, setState] = useState<Theme>("light");

  useLayoutEffect(() => {
    if (document.documentElement.dataset.theme === "dark") setState("dark");
  }, []);

  function setTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the switch still works for this visit.
    }
    setState(next);
  }

  return [theme, setTheme] as const;
}
