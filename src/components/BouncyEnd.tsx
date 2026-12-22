import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { bounceAtEnd } from "../lib/bounceAtEnd";
import "./BouncyEnd.css";

// One for each time somebody reaches the end, the last one stays.
const NOTES = [
  "you have reached the end",
  "you have reached the end",
  "you have reached the end",
  "still the end",
  "there is really nothing here",
  "nice try",
  "okay, go and play with the terminal",
];

// Bounces below its children and shows a note there, but only to somebody who
// keeps scrolling.
export function BouncyEnd({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(
    () =>
      bounceAtEnd({
        content: contentRef.current!,
        onCount: (value) => flushSync(() => setCount(value)),
      }),
    [],
  );

  return (
    <div className="bouncy-end">
      <div ref={contentRef}>
        {children}
        {count > 0 && (
          <div className="end-note">
            <p>{NOTES[Math.min(count, NOTES.length) - 1]}</p>
          </div>
        )}
      </div>
    </div>
  );
}
