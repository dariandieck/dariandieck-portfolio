import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";

// How much of the bar stays in the page, so the window can be pulled back.
const GRIP = 64;
const MIN_WIDTH = 280;
const MIN_HEIGHT = 160;

// Which sides a handle moves: -1 is left or top, 1 is right or bottom.
export const HANDLES = [
  { name: "top", x: 0, y: -1 },
  { name: "right", x: 1, y: 0 },
  { name: "bottom", x: 0, y: 1 },
  { name: "left", x: -1, y: 0 },
  { name: "top-left", x: -1, y: -1 },
  { name: "top-right", x: 1, y: -1 },
  { name: "bottom-right", x: 1, y: 1 },
  { name: "bottom-left", x: -1, y: 1 },
] as const;

type Handle = (typeof HANDLES)[number];
type Box = { x: number; y: number; width: number; height: number };

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

// Between two pixels of the screen the text would be blurred and pale.
const snap = (value: number) =>
  Math.round(value * devicePixelRatio) / devicePixelRatio;

// Lets the window be dragged by its bar, also past the edges, and resized on
// every side. Changes the element directly: going through React would render the
// whole output again for every step of the mouse.
export function useWindow(
  path: string,
  outputRef: RefObject<HTMLElement | null>,
) {
  const windowRef = useRef<HTMLElement>(null);
  const position = useRef({ x: 0, y: 0 });

  // The window may leave the page on every side but the top, where its bar would
  // be out of reach.
  function moveTo(x: number, y: number) {
    const element = windowRef.current;
    if (!element) return;
    const bar = element.firstElementChild as HTMLElement;
    const right = document.documentElement.clientWidth - GRIP;
    const bottom = window.innerHeight - bar.offsetHeight;
    position.current = {
      x: snap(clamp(x, GRIP - element.offsetWidth, right)),
      y: snap(clamp(y, 0, bottom)),
    };
    element.style.translate = `${position.current.x}px ${position.current.y}px`;
  }

  // Moves only the sides of the handle, the opposite ones stay where they are.
  function resize(start: Box, handle: Handle, moveX: number, moveY: number) {
    const element = windowRef.current;
    if (!element) return;
    const maxWidth = document.documentElement.clientWidth;
    // Pulled at the top, the window ends at the edge of the page.
    const maxHeight =
      handle.y < 0 ? start.y + start.height : window.innerHeight;
    const width = snap(
      clamp(start.width + handle.x * moveX, MIN_WIDTH, maxWidth),
    );
    const height = snap(
      clamp(start.height + handle.y * moveY, MIN_HEIGHT, maxHeight),
    );
    if (handle.x !== 0) element.style.width = `${width}px`;
    if (handle.y !== 0) element.style.height = `${height}px`;
    moveTo(
      handle.x < 0 ? start.x + start.width - width : start.x,
      handle.y < 0 ? start.y + start.height - height : start.y,
    );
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

  // Follows the pointer from pressing to releasing it. The start function gets
  // called once and returns what to do for every step.
  const follow = (start: () => (moveX: number, moveY: number) => void) => ({
    // Keeps the focus in the input line.
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      if ((event.target as Element).closest("button")) return;
      const target = event.currentTarget;
      const { clientX, clientY, pointerId } = event;
      const step = start();
      const move = (event: globalThis.PointerEvent) => {
        if (event.pointerId === pointerId) {
          step(event.clientX - clientX, event.clientY - clientY);
        }
      };
      const stop = (event: globalThis.PointerEvent) => {
        if (event.pointerId !== pointerId) return;
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerup", stop);
        target.removeEventListener("pointercancel", stop);
      };
      target.setPointerCapture(pointerId);
      target.addEventListener("pointermove", move);
      target.addEventListener("pointerup", stop);
      target.addEventListener("pointercancel", stop);
    },
  });

  return {
    windowRef,
    dragHandlers: follow(() => {
      const { x, y } = position.current;
      return (moveX, moveY) => moveTo(x + moveX, y + moveY);
    }),
    resizeHandlers: (handle: Handle) =>
      follow(() => {
        const { width = 0, height = 0 } =
          windowRef.current?.getBoundingClientRect() ?? {};
        const start = { ...position.current, width, height };
        const output = outputRef.current;
        // Whoever reads the newest line keeps seeing it.
        const atEnd =
          output !== null &&
          output.scrollHeight - output.scrollTop - output.clientHeight < 2;
        return (moveX, moveY) => {
          resize(start, handle, moveX, moveY);
          if (atEnd) output.scrollTo(0, output.scrollHeight);
        };
      }),
  };
}
