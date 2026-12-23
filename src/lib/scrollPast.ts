// How far to scroll on past the end of the page, about three notches of a wheel.
const THRESHOLD = 300;
// A finger covers less distance than a wheel.
export const TOUCH_FACTOR = 3;
// After this many milliseconds without an event, the next one is a new movement.
export const PAUSE = 200;
// How long the progress stays after the last event.
const RESET = 500;
// The progress needs at least this long from 0 to 1. Otherwise the page would
// change in a flash when somebody scrolls quickly.
const FILL_TIME = 150;

type Options = {
  direction: "down" | "up";
  // From 0 to 1, where 1 starts the change of the page.
  onProgress: (progress: number) => void;
  changePage: () => Promise<void>;
};

// While the page changes.
export let held = false;

// The terminal scrolls its own output.
export const inTerminal = ({ target }: Event) =>
  target instanceof Element && target.closest(".terminal") !== null;

// A trackpad keeps scrolling after the fingers have left it. Without this, that
// would move the new page right away.
async function holdScrolling(change: Promise<void>) {
  let last = -Infinity;
  const hold = (event: WheelEvent) => {
    if (inTerminal(event)) return;
    event.preventDefault();
    last = performance.now();
  };
  held = true;
  addEventListener("wheel", hold, { passive: false });
  try {
    await change;
    // Not longer than a second, so nobody is stuck who really keeps scrolling.
    const end = performance.now() + 1000;
    while (performance.now() < Math.min(end, last + PAUSE)) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  } finally {
    removeEventListener("wheel", hold);
    held = false;
  }
}

// Changes the page when somebody keeps scrolling at the end of it, or with "up"
// at its start. Returns a function that stops listening.
export function onScrollPast({ direction, onProgress, changePage }: Options) {
  const sign = direction === "down" ? 1 : -1;
  let target = 0;
  let progress = 0; // Follows the target.
  let frame = 0;
  let lastFrame = 0;
  let finish: ((filled: boolean) => void) | undefined;
  let resetTimer = 0;
  let lastWheel = -Infinity;
  let touchY = 0;
  let startedAtEnd = false;

  function atEnd() {
    if (direction === "up") return scrollY <= 0;
    return scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  }

  function follow(now: number) {
    const step = Math.max(0, now - lastFrame) / FILL_TIME;
    lastFrame = now;
    progress =
      target > progress
        ? Math.min(target, progress + step)
        : Math.max(target, progress - step);
    onProgress(progress);
    frame = progress === target ? 0 : requestAnimationFrame(follow);
    if (progress === 1) finish?.(true);
  }

  function setTarget(value: number) {
    target = Math.min(1, value);
    if (frame) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(follow);
  }

  async function changeWhenFilled() {
    const filled = await new Promise<boolean>((resolve) => (finish = resolve));
    if (filled) await changePage();
  }

  function push(event: Event, distance: number) {
    if (distance * sign <= 0 || !atEnd()) return;
    // Whoever scrolls quickly back to the top of a page wants to stay on it.
    if (direction === "up" && !startedAtEnd) return;
    if (event.cancelable) event.preventDefault();
    setTarget(target + Math.abs(distance) / THRESHOLD);
    clearTimeout(resetTimer);
    if (target === 1) void holdScrolling(changeWhenFilled());
    else resetTimer = window.setTimeout(() => setTarget(0), RESET);
  }

  function handleWheel(event: WheelEvent) {
    // With Ctrl the wheel zooms.
    if (held || event.ctrlKey || inTerminal(event)) return;
    const now = performance.now();
    if (now - lastWheel > PAUSE) startedAtEnd = atEnd();
    lastWheel = now;
    push(event, event.deltaY);
  }

  function handleTouchStart(event: TouchEvent) {
    touchY = event.touches[0].clientY;
    startedAtEnd = atEnd();
  }

  function handleTouchMove(event: TouchEvent) {
    if (held || event.touches.length > 1 || inTerminal(event)) return;
    const { clientY } = event.touches[0];
    push(event, (touchY - clientY) * TOUCH_FACTOR);
    touchY = clientY;
  }

  addEventListener("wheel", handleWheel, { passive: false });
  addEventListener("touchstart", handleTouchStart, { passive: true });
  addEventListener("touchmove", handleTouchMove, { passive: false });
  return () => {
    finish?.(false);
    cancelAnimationFrame(frame);
    clearTimeout(resetTimer);
    onProgress(0);
    removeEventListener("wheel", handleWheel);
    removeEventListener("touchstart", handleTouchStart);
    removeEventListener("touchmove", handleTouchMove);
  };
}
