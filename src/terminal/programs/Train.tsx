import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { ProgramProps } from "../Terminal";
import "./programs.css";

const SMOKE = [
  ["          (   )  (    )", "     ( ) (  )            "],
  ["        (  )   (   )   ", "    (  )  ( )            "],
];
const BODY = [
  "   __      ___     _________   _______________",
  "  |  |    /   \\   |  _   _  |  |             |",
  " _|  |___|_____|__| |_| |_| |  |   DARIAN'S  |",
  "|                 |         |  |   EXPRESS   |",
  "|=================|_________|__|_____________|",
];
const WHEELS = [
  " \\_(O)--(O)--(O)__/ (o) (o)    (o)(o) (o)(o) ",
  " \\_(0)__(0)__(0)--/ (c) (c)    (c)(c) (c)(c) ",
];

// The classic for everyone who types sl instead of ls.
export function Train({ exit }: ProgramProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const trainRef = useRef<HTMLPreElement>(null);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const screen = screenRef.current;
    const train = trainRef.current;
    if (!screen || !train) return;
    screen.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = setTimeout(exit, 2000);
      return () => clearTimeout(timer);
    }
    const letter = train.offsetWidth / BODY[1].length;
    const distance = screen.clientWidth + train.offsetWidth;
    const drive = train.animate(
      { translate: [`${screen.clientWidth}px`, `${-train.offsetWidth}px`] },
      {
        duration: 5000,
        // From letter to letter, as in a real terminal.
        easing: `steps(${Math.round(distance / letter)})`,
        fill: "both",
      },
    );
    drive.onfinish = () => exit();
    const timer = setInterval(() => setFrame((old) => 1 - old), 140);
    return () => {
      clearInterval(timer);
      drive.cancel();
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    const { key, ctrlKey } = event;
    if (key === "q" || key === "Escape" || (ctrlKey && key === "c")) {
      event.preventDefault(); // Otherwise the q ends up in the input line.
      exit();
    }
  }

  return (
    <div
      className="terminal-program train"
      ref={screenRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <pre ref={trainRef} role="img" aria-label="A steam train">
        {[...SMOKE[frame], ...BODY, WHEELS[frame]].join("\n")}
      </pre>
    </div>
  );
}
