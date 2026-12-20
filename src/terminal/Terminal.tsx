import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { pageTransition } from "../lib/pageTransition";
import type { Theme } from "../lib/useTheme";
import { complete, greeting, run, userAndHost } from "./shell";
import "./Terminal.css";

type Props = {
  // The current page, which is also the current directory.
  path: string;
  navigate: (path: string) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  close: () => void;
};

// A typed command has the directory it was typed in, output has none.
type Entry = { cwd?: string; text: string };

// When the lines of the greeting appear after opening, in milliseconds. The
// prompt comes with the last one.
const START = [350, 600, 900];

export function Terminal({ path, navigate, theme, setTheme, close }: Props) {
  const [entries, setEntries] = useState<Entry[]>(() =>
    greeting.map((text) => ({ text })),
  );
  // How many lines of the greeting are there already.
  const [started, setStarted] = useState(() =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ? START.length : 0,
  );
  const ready = started >= START.length;
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  // Position in the history, history.length is the new line.
  const [recalled, setRecalled] = useState(0);
  const [caret, setCaret] = useState({ at: 0, scrolled: 0 });
  const busy = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const { windowRef, dragHandlers } = useDrag(path);

  // Takes the focus and gives it back when the terminal closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });
    return () => previous?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (ready) return;
    const timers = START.map((delay, i) =>
      setTimeout(() => setStarted((old) => Math.max(old, i + 1)), delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [ready]);

  useLayoutEffect(() => {
    outputRef.current?.scrollTo(0, outputRef.current.scrollHeight);
  }, [entries, path]);

  // Follows the real caret, which is hidden behind the block cursor.
  function updateCaret() {
    const line = inputRef.current;
    if (line) {
      setCaret({ at: line.selectionEnd ?? 0, scrolled: line.scrollLeft });
    }
  }
  useLayoutEffect(updateCaret, [input]);

  const print = (...added: Entry[]) => setEntries((old) => [...old, ...added]);

  async function submit() {
    if (busy.current) return; // Still moving to another page.
    const lines = input.trim() ? [...history, input.trim()] : history;
    const result = run(input, { cwd: path, theme, history: lines });
    setHistory(lines);
    setRecalled(lines.length);
    setInput("");

    if (result.exit) return close();
    if (result.clear) return setEntries([]);
    print(
      { cwd: path, text: input },
      ...(result.output ?? []).map((text) => ({ text })),
    );
    if (result.theme) setTheme(result.theme);
    if (result.openUrl) window.open(result.openUrl, "_blank", "noopener");
    if (result.goTo) {
      const target = result.goTo;
      busy.current = true;
      await pageTransition(() => navigate(target), target === "/");
      busy.current = false;
    }
  }

  function recall(index: number) {
    const next = Math.max(0, Math.min(history.length, index));
    setRecalled(next);
    setInput(history[next] ?? "");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const { key, ctrlKey } = event;
    setStarted(START.length); // Nobody has to wait for the animation.
    // With an empty line Tab moves on as usual, so the keyboard is not trapped.
    if (key === "Tab" && !event.shiftKey && input !== "") {
      const completed = complete(input, path);
      setInput(completed.input);
      if (completed.input === input && completed.options.length > 0) {
        print(
          { cwd: path, text: input },
          { text: completed.options.join("  ") },
        );
      }
    } else if (key === "Enter") void submit();
    else if (key === "ArrowUp") recall(recalled - 1);
    else if (key === "ArrowDown") recall(recalled + 1);
    else if (key === "Escape") close();
    else if (ctrlKey && key === "l") setEntries([]);
    else if (ctrlKey && key === "c" && !getSelection()?.toString()) {
      print({ cwd: path, text: `${input}^C` });
      setInput("");
      setRecalled(history.length);
    } else return;
    event.preventDefault();
  }

  return (
    <section
      className="terminal"
      role="dialog"
      aria-label="Terminal"
      ref={windowRef}
    >
      <header className="terminal-bar" {...dragHandlers}>
        <span>{ready && `${userAndHost}: ${path}`}</span>
        <button type="button" aria-label="Close terminal" onClick={close}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3L13 13M13 3L3 13" />
          </svg>
        </button>
      </header>
      <div
        className="terminal-output"
        ref={outputRef}
        onClick={() => {
          // Keep text selectable.
          if (!getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        <div role="log">
          {(ready ? entries : entries.slice(0, started)).map((entry, i) => (
            <div className="terminal-line" key={i}>
              {entry.cwd && (
                <>
                  <Prompt path={entry.cwd} />{" "}
                </>
              )}
              {/^https?:\/\/\S+$/.test(entry.text) ? (
                <a href={entry.text} target="_blank" rel="noreferrer">
                  {entry.text}
                </a>
              ) : entry.cwd ? (
                entry.text
              ) : (
                <Output text={entry.text} />
              )}
            </div>
          ))}
        </div>
        <label className="terminal-input">
          {ready && <Prompt path={path} />}
          <span className="terminal-typing">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              onSelect={updateCaret}
              onScroll={updateCaret}
              aria-label="Command"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
            />
            <span
              // A new key restarts the blinking, so the cursor stays visible while
              // typing.
              key={`${input}:${caret.at}`}
              className="terminal-cursor"
              style={{ left: `calc(${caret.at}ch - ${caret.scrolled}px)` }}
            />
          </span>
        </label>
      </div>
    </section>
  );
}

// visitor@dariandieck:/portfolio$, with the same colors as bash on Ubuntu.
function Prompt({ path }: { path: string }) {
  return (
    <b>
      <span className="terminal-user">{userAndHost}</span>:
      <span className="terminal-path">{path}</span>$
    </b>
  );
}

// Directories, like portfolio/, have the color of the path.
function Output({ text }: { text: string }) {
  return text.split(/(\S+\/)(?=\s|$)/).map((part, i) =>
    i % 2 === 1 ? (
      <span className="terminal-path" key={i}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// How much of the bar stays in the page, so the window can be pulled back.
const GRIP = 64;

type Limits = { left: number; right: number; bottom: number };

// Between two pixels of the screen the text would be blurred and pale.
const snap = (value: number) =>
  Math.round(value * devicePixelRatio) / devicePixelRatio;

// Lets the window be dragged by its bar, also past the edges. Moves the element
// directly: going through React would render the whole output again for
// every step of the mouse.
function useDrag(path: string) {
  const windowRef = useRef<HTMLElement>(null);
  const position = useRef({ x: 0, y: 0 });
  const grip = useRef<{ x: number; y: number; limits: Limits } | null>(null);

  // The window may leave the page on every side but the top, where its bar would
  // be out of reach.
  function measureLimits() {
    const bar = windowRef.current?.firstElementChild as HTMLElement | null;
    return {
      left: GRIP - (windowRef.current?.offsetWidth ?? 0),
      right: document.documentElement.clientWidth - GRIP,
      bottom: window.innerHeight - (bar?.offsetHeight ?? 0),
    };
  }

  function moveTo(x: number, y: number, limits = measureLimits()) {
    position.current = {
      x: snap(Math.max(limits.left, Math.min(limits.right, x))),
      y: snap(Math.max(0, Math.min(limits.bottom, y))),
    };
    if (windowRef.current) {
      const { x, y } = position.current;
      windowRef.current.style.translate = `${x}px ${y}px`;
    }
  }

  // Starts in the middle of the right half, where it covers no text.
  useLayoutEffect(() => {
    const { offsetWidth = 0, offsetHeight = 0 } = windowRef.current ?? {};
    const width = document.documentElement.clientWidth;
    const room = width - offsetWidth;
    if (width < 720) moveTo(room / 2, 80);
    else {
      moveTo(
        Math.min(room, width * 0.75 - offsetWidth / 2),
        Math.max(0, window.innerHeight - offsetHeight) / 2,
      );
    }
  }, []);

  // Keeps the bar in reach when the page gets smaller, also by a scrollbar.
  useLayoutEffect(() => {
    const keepInReach = () => moveTo(position.current.x, position.current.y);
    keepInReach();
    addEventListener("resize", keepInReach);
    return () => removeEventListener("resize", keepInReach);
  }, [path]);

  const release = () => {
    grip.current = null;
  };

  return {
    windowRef,
    dragHandlers: {
      // Keeps the focus in the input line while dragging.
      onMouseDown: (event: MouseEvent) => event.preventDefault(),
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.button !== 0) return;
        if ((event.target as Element).closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = {
          x: event.clientX - position.current.x,
          y: event.clientY - position.current.y,
          limits: measureLimits(),
        };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        if (!grip.current) return;
        const { x, y, limits } = grip.current;
        moveTo(event.clientX - x, event.clientY - y, limits);
      },
      onPointerUp: release,
      onPointerCancel: release,
    },
  };
}
