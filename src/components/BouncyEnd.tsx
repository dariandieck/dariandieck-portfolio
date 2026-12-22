import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { bounceAtEnd } from "../lib/bounceAtEnd";
import { TerminalButton } from "./TerminalButton";
import "./BouncyEnd.css";

// One for each time somebody reaches the end. The last one stays and has the
// button for the terminal next to it.
const NOTES = [
  "you have reached the end",
  "you have reached the end",
  "you have reached the end",
  "still the end",
  "there is really nothing here",
  "nice try",
  "okay, go and play with the terminal",
];

type Props = { openTerminal: () => void; children: ReactNode };

// Bounces below its children and shows a note there, but only to somebody who
// keeps scrolling.
export function BouncyEnd({ openTerminal, children }: Props) {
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
            {count >= NOTES.length && (
              <>
                <svg className="pointer" viewBox="0 0 24 16" aria-hidden="true">
                  <path d="M2 8H21M15.5 2.5L21 8L15.5 13.5" />
                </svg>
                <TerminalButton onClick={openTerminal} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
