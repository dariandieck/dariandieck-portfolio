import { useState } from "react";

export type Theme = "light" | "dark";

// The initial theme is set in index.html, before the first paint.
export function useTheme() {
  const [theme, setState] = useState<Theme>(
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );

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
