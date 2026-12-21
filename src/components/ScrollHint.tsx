import { useEffect, useRef } from "react";
import { pageTransition } from "../lib/pageTransition";
import { onScrollPast } from "../lib/scrollPast";
import "./ScrollHint.css";

type Props = {
  direction: "down" | "up";
  to: string;
  navigate: (path: string) => void;
  children: string;
};

// Leads to another page by scrolling on. The line fills up on the way. Below the
// page with "down", with "up" it comes in from the top while scrolling.
export function ScrollHint({ direction, to, navigate, children }: Props) {
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onScrollPast({
        direction,
        onProgress: (progress) =>
          hintRef.current?.style.setProperty("--progress", `${progress}`),
        changePage: () =>
          pageTransition(() => navigate(to), direction === "up"),
      }),
    [direction, to, navigate],
  );

  return (
    <div
      className={`scroll-hint ${direction}`}
      ref={hintRef}
      aria-hidden={direction === "up"}
    >
      <p>{children}</p>
      {direction === "down" && (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2V13M3.5 8.5L8 13L12.5 8.5" />
        </svg>
      )}
      <span className="progress" />
    </div>
  );
}
