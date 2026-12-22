import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ProgramProps } from "../Terminal";
import "./programs.css";

type Point = { x: number; y: number };
type Size = { columns: number; rows: number };
type Game = { snake: Point[]; food: Point; over: boolean };

const CELL = 16; // Pixels, the same as in programs.css.
const START_LENGTH = 4;
const SWIPE = 24; // Pixels a finger has to move for a turn.

const KEYS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};
Object.assign(KEYS, {
  w: KEYS.ArrowUp,
  s: KEYS.ArrowDown,
  a: KEYS.ArrowLeft,
  d: KEYS.ArrowRight,
});

// Until the page is reloaded, nothing is stored.
let best = 0;

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

function placeFood(snake: Point[], { columns, rows }: Size): Point | undefined {
  const free = Array.from({ length: columns * rows }, (_, i) => ({
    x: i % columns,
    y: Math.floor(i / columns),
  })).filter((cell) => !snake.some((part) => same(part, cell)));
  return free[Math.floor(Math.random() * free.length)];
}

function newGame(size: Size): Game {
  const y = Math.floor(size.rows / 2);
  const snake = Array.from({ length: START_LENGTH }, (_, i) => ({
    x: START_LENGTH - i,
    y,
  }));
  return { snake, food: placeFood(snake, size) ?? { x: 0, y: 0 }, over: false };
}

function move({ snake, food }: Game, direction: Point, size: Size): Game {
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  const eats = same(head, food);
  // The end moves away in the same step, so its cell is free.
  const rest = eats ? snake : snake.slice(0, -1);
  const outside =
    head.x < 0 || head.y < 0 || head.x >= size.columns || head.y >= size.rows;
  if (outside || rest.some((part) => same(part, head))) {
    return { snake, food, over: true };
  }
  const moved = [head, ...rest];
  const next = eats ? placeFood(moved, size) : food;
  // Without room for more food the game is won.
  return { snake: moved, food: next ?? food, over: !next };
}

export function Snake({ exit }: ProgramProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const direction = useRef(KEYS.ArrowRight);
  // Turns that are still to come, so two quick ones are not lost.
  const turns = useRef<Point[]>([]);
  const touch = useRef<Point | null>(null);
  const score = game ? game.snake.length - START_LENGTH : 0;

  // As large as the window is at the start.
  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const measured = {
      columns: Math.floor(board.clientWidth / CELL),
      rows: Math.floor(board.clientHeight / CELL),
    };
    setSize(measured);
    setGame(newGame(measured));
    screenRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!game || !size || game.over) return;
    const timer = setInterval(
      () => {
        // Waits while somebody does something else on the page.
        if (document.activeElement !== screenRef.current) return;
        direction.current = turns.current.shift() ?? direction.current;
        const next = move(game, direction.current, size);
        best = Math.max(best, next.snake.length - START_LENGTH);
        setGame(next);
      },
      Math.max(60, 130 - score * 3),
    );
    return () => clearInterval(timer);
  }, [game, size, score]);

  function turn(next: Point) {
    const last = turns.current.at(-1) ?? direction.current;
    const sameAxis = (next.x === 0) === (last.x === 0);
    if (!sameAxis && turns.current.length < 3) turns.current.push(next);
  }

  function restart() {
    if (!size) return;
    direction.current = KEYS.ArrowRight;
    turns.current = [];
    setGame(newGame(size));
    screenRef.current?.focus({ preventScroll: true });
  }

  const quit = () => exit(`snake: ${score} points, best: ${best}`);

  function handleKeyDown(event: KeyboardEvent) {
    const { key, ctrlKey } = event;
    if (key === "q" || key === "Escape" || (ctrlKey && key === "c")) quit();
    else if (ctrlKey || event.metaKey || event.altKey) return;
    else if (key === "Enter" && game?.over) restart();
    else if (Object.hasOwn(KEYS, key)) turn(KEYS[key]);
    else return;
    event.preventDefault();
  }

  function handlePointerMove({ clientX, clientY }: PointerEvent) {
    if (!touch.current) return;
    const x = clientX - touch.current.x;
    const y = clientY - touch.current.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < SWIPE) return;
    turn(
      Math.abs(x) > Math.abs(y)
        ? { x: Math.sign(x), y: 0 }
        : { x: 0, y: Math.sign(y) },
    );
    touch.current = { x: clientX, y: clientY };
  }

  return (
    <div
      className="terminal-program snake"
      ref={screenRef}
      tabIndex={-1}
      role="application"
      aria-label="Snake"
      onKeyDown={handleKeyDown}
    >
      <div
        className="snake-area"
        ref={boardRef}
        onPointerDown={({ clientX, clientY }) => {
          touch.current = { x: clientX, y: clientY };
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={() => (touch.current = null)}
        onPointerCancel={() => (touch.current = null)}
      >
        {size && game && (
          <div
            className="snake-board"
            style={{ width: size.columns * CELL, height: size.rows * CELL }}
          >
            {game.snake.map(({ x, y }, i) => (
              <span
                className="snake-part"
                key={i}
                style={{ left: x * CELL, top: y * CELL }}
              />
            ))}
            <span
              className="snake-food"
              style={{ left: game.food.x * CELL, top: game.food.y * CELL }}
            />
          </div>
        )}
      </div>
      {/* The buttons must not take the focus, the game would stop. */}
      <p onMouseDown={(event) => event.preventDefault()}>
        <output>
          {game?.over ? "Game over. " : ""}
          Score {score}, best {best}
        </output>
        {game?.over && (
          <button type="button" tabIndex={-1} onClick={restart}>
            Enter: again
          </button>
        )}
        <button type="button" tabIndex={-1} onClick={quit}>
          q: quit
        </button>
      </p>
    </div>
  );
}
