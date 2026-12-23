import {
  type ComponentType,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { pageTransition } from "../lib/pageTransition";
import type { Theme } from "../lib/useTheme";
import { complete, greeting, run, userAndHost } from "./shell";
import { HANDLES, useWindow } from "./useWindow";
import "./Terminal.css";

export type TerminalProps = {
  // The current page, which is also the current directory.
  path: string;
  navigate: (path: string) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  close: () => void;
};

// Programs take over the window until they call exit, which prints the last
// lines. Only loaded when somebody starts them.
export type ProgramProps = { exit: (...lines: string[]) => void };
const PROGRAMS = {
  sl: async () => (await import("./programs/Train")).Train,
  snake: async () => (await import("./programs/Snake")).Snake,
};
export type ProgramName = keyof typeof PROGRAMS;

// A typed command has the directory it was typed in, output has none.
type Entry = { cwd?: string; text: string };

// When the lines of the greeting appear after opening, in milliseconds. The
// prompt comes with the last one, and with it what was typed until then.
const START = [350, 600, 1500];

// Longer commands are cut off. Very long ones would freeze the page.
const MAX_LENGTH = 256;

export function Terminal({
  path,
  navigate,
  theme,
  setTheme,
  close,
}: TerminalProps) {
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
  const [caret, setCaret] = useState(0);
  const [Program, setProgram] = useState<ComponentType<ProgramProps> | null>(
    null,
  );
  const busy = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typedRef = useRef<HTMLElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const { windowRef, dragHandlers, resizeHandlers } = useWindow(
    path,
    outputRef,
  );

  // Takes the focus and gives it back when the terminal closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });
    return () => previous?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (ready) return;
    const timers = START.map((delay, i) =>
      setTimeout(() => setStarted(i + 1), delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [ready]);

  useLayoutEffect(() => {
    outputRef.current?.scrollTo(0, outputRef.current.scrollHeight);
  }, [entries, path, input, Program]);

  // Follows the real caret, which is hidden behind the block cursor.
  function updateCaret() {
    setCaret(inputRef.current?.selectionEnd ?? 0);
  }
  useLayoutEffect(updateCaret, [input]);

  // The input lies on top of the visible text and starts at the same place, so
  // clicks and selections hit the right letters.
  useLayoutEffect(() => {
    const line = inputRef.current;
    if (!line) return;
    const align = () => {
      const typed = typedRef.current;
      const first = typed?.parentElement?.firstElementChild as HTMLElement;
      if (!typed) return;
      // On narrow windows the prompt alone can take more than one line.
      line.style.paddingTop = `${typed.offsetTop - first.offsetTop}px`;
      line.style.textIndent = `${typed.offsetLeft}px`;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(line);
    return () => observer.disconnect();
  }, [path, ready]);

  const print = (...added: Entry[]) => setEntries((old) => [...old, ...added]);

  async function submit() {
    if (busy.current) return; // Still moving to another page or in an effect.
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
    if (result.effect || result.program) {
      busy.current = true;
      try {
        if (result.program) {
          const loaded = await PROGRAMS[result.program]();
          setProgram(() => loaded);
        } else if (result.effect && windowRef.current) {
          await result.effect({
            terminal: windowRef.current,
            print: (...lines) => print(...lines.map((text) => ({ text }))),
          });
        }
      } catch (error) {
        // For example because a new version of the site went online.
        console.error(error);
        print({ text: "This did not work. Reload the page and try again." });
      } finally {
        busy.current = false;
      }
    }
  }

  function exitProgram(...lines: string[]) {
    // The input line has to be visible again to take the focus.
    flushSync(() => setProgram(null));
    print(...lines.map((text) => ({ text })));
    inputRef.current?.focus({ preventScroll: true });
  }

  function recall(index: number) {
    const next = Math.max(0, Math.min(history.length, index));
    setRecalled(next);
    setInput(history[next] ?? "");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const { key, ctrlKey } = event;
    if (!ready && key !== "Escape") {
      // Only collects text. Nobody sees where Tab and the arrows would move to.
      const ignored =
        key === "Enter" ||
        key.startsWith("Arrow") ||
        (key === "Tab" && input !== "");
      if (ignored) event.preventDefault();
      return;
    }
    // With an empty line Tab moves on as usual, so the keyboard is not trapped.
    if (key === "Tab" && !event.shiftKey && input !== "") {
      const completed = complete(input, path);
      if (completed.input.length <= MAX_LENGTH) setInput(completed.input);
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

  // The whole character, an emoji has two parts.
  const underCursor =
    caret < input.length ? String.fromCodePoint(input.codePointAt(caret)!) : "";

  return (
    <dialog className="terminal" open aria-label="Terminal" ref={windowRef}>
      <header className="terminal-bar" {...dragHandlers}>
        <p>{ready && `${userAndHost}: ${path}`}</p>
        <button type="button" aria-label="Close terminal" onClick={close}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3L13 13M13 3L3 13" />
          </svg>
        </button>
      </header>
      <div
        className="terminal-output"
        ref={outputRef}
        hidden={Program !== null}
        onClick={() => {
          // Keep text selectable.
          if (!getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        <section role="log">
          {(ready ? entries : entries.slice(0, started)).map((entry, i) => (
            <p
              className={`terminal-line${entry.cwd ? " typed" : ""}`}
              key={i}
            >
              {entry.cwd ? (
                <>
                  <Prompt path={entry.cwd} /> <kbd>{entry.text}</kbd>
                </>
              ) : (
                <samp>
                  <Output text={entry.text} />
                </samp>
              )}
            </p>
          ))}
        </section>
        <label className="terminal-input terminal-line typed">
          {ready && (
            <>
              <Prompt path={path} />{" "}
            </>
          )}
          <kbd ref={typedRef} aria-hidden="true">
            {ready && input.slice(0, caret)}
            <span className="terminal-cell">
              {(ready && underCursor) || " "}
              <span
                // A new key restarts the blinking, so the cursor stays visible
                // while typing.
                key={ready ? `${input}:${caret}` : "waiting"}
                className="terminal-cursor"
              />
            </span>
            {ready && input.slice(caret + underCursor.length)}
          </kbd>
          <textarea
            ref={inputRef}
            value={input}
            maxLength={MAX_LENGTH}
            // A command has one line, also when the pasted text has more.
            onChange={(event) =>
              setInput(event.target.value.replace(/[\r\n]+/g, " "))
            }
            onKeyDown={handleKeyDown}
            onSelect={updateCaret}
            aria-label="Command"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </label>
      </div>
      {Program && <Program exit={exitProgram} />}
      {HANDLES.map((handle) => (
        <div
          className={`terminal-handle ${handle.name}`}
          key={handle.name}
          {...resizeHandlers(handle)}
        />
      ))}
    </dialog>
  );
}

// visitor@dariandieck:/portfolio$, with the same colors as bash on Ubuntu.
function Prompt({ path }: { path: string }) {
  return (
    <samp className="terminal-prompt">
      <span className="terminal-user">{userAndHost}</span>:
      <span className="terminal-path">{path}</span>$
    </samp>
  );
}

// Addresses are links, and directories, like portfolio/, have the color of the
// path. A dot or comma behind an address does not belong to it.
function Output({ text }: { text: string }) {
  return text
    .split(/(https?:\/\/\S*[^\s.,)]|\S+\/(?=\s|$))/)
    .map((part, i) => {
      if (i % 2 === 0) return part;
      return part.startsWith("http") ? (
        <a href={part} target="_blank" rel="noreferrer" key={i}>
          {part}
        </a>
      ) : (
        <span className="terminal-path" key={i}>
          {part}
        </span>
      );
    });
}
