import { useEffect, useRef } from "react";
import { pageTransition } from "../lib/pageTransition";
import { onScrollPast } from "../lib/scrollPast";
import { PageLink } from "./PageLink";
import "./ScrollHint.css";

type Props = {
  direction: "down" | "up";
  to: string;
  navigate: (path: string) => void;
  children: string;
};

// Leads to another page by scrolling on or by a click. The line fills up on the
// way. Below the page with "down", with "up" it comes in from the top while
// scrolling.
export function ScrollHint({ direction, to, navigate, children }: Props) {
  const hintRef = useRef<HTMLDivElement>(null);
  const up = direction === "up";

  useEffect(
    () =>
      onScrollPast({
        direction,
        onProgress(progress) {
          const hint = hintRef.current;
          hint?.style.setProperty("--progress", `${progress}`);
          hint?.classList.toggle("active", progress > 0);
        },
        changePage: () => pageTransition(() => navigate(to), up),
      }),
    [direction, up, to, navigate],
  );

  // With the keyboard there is the back arrow instead of the hidden hint.
  return (
    <div className={`scroll-hint ${direction}`} ref={hintRef} aria-hidden={up}>
      <PageLink
        to={to}
        navigate={navigate}
        back={up}
        tabIndex={up ? -1 : undefined}
      >
        <span className="label">{children}</span>
        {!up && (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 2V13M3.5 8.5L8 13L12.5 8.5" />
          </svg>
        )}
        <span className="progress" />
      </PageLink>
    </div>
  );
}
