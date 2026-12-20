import { useState } from "react";
import "./ThemeToggle.css";

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

// The initial theme is set in index.html, before the first paint.
export function ThemeToggle() {
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === "dark",
  );

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Storage can be blocked; the switch still works for this visit.
    }
    setDark(!dark);
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={toggle}
    >
      {/* A sun that turns into a moon: a circle slides over the disc, the rays
          pull in and two stars appear. The states are in ThemeToggle.css. */}
      <svg viewBox="0 0 32 32" aria-hidden="true">
        {/* Fixed mask area: by default it follows the size of the disc, and some
            browsers keep the small sun's area and cut off the moon. */}
        <mask
          id="moon-shadow"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="32"
          height="32"
        >
          <rect width="32" height="32" fill="white" />
          <circle className="shadow" cx="21.5" cy="11" r="9" fill="black" />
        </mask>
        <g mask="url(#moon-shadow)">
          <circle className="disc" cx="16" cy="16" r="6" />
        </g>
        <g className="rays">
          {RAYS.map((angle, i) => (
            <line
              key={angle}
              x1="16"
              y1="6.5"
              x2="16"
              y2="2.5"
              pathLength="1"
              transform={`rotate(${angle} 16 16)`}
              style={{ transitionDelay: `${i * 30}ms` }}
            />
          ))}
        </g>
        <path className="star" d="M21 6.5Q21 10 24.5 10Q21 10 21 13.5Q21 10 17.5 10Q21 10 21 6.5Z" />
        <path className="star" d="M27 2.5Q27 5 29.5 5Q27 5 27 7.5Q27 5 24.5 5Q27 5 27 2.5Z" />
      </svg>
    </button>
  );
}
