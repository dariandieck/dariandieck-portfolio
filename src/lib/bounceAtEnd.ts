import { held, inTerminal, PAUSE, TOUCH_FACTOR } from "./scrollPast";

// How far to scroll on at the end of the page until the note comes in. One notch
// of a mouse wheel is about 100.
const THRESHOLD = 1500;
// Starts from 0 again after this many milliseconds without scrolling.
const RESET = 1200;
// The scrolling that brought in the note does not bounce yet, but nobody is
// stuck for longer than this.
const HOLD = 1000;
// A bounce takes about this long and counts once, however often the wheel turns.
const BOUNCE = 600;
// Without a pause, scrolling counts again after this long.
const NEXT = 900;
// What a key press counts as.
const KEY_DISTANCE = 100;
const KEYS = ["ArrowDown", "PageDown", "End", " "];
// The page never moves further than this.
const MAX = 160;
const SPRING = { stiffness: 170, damping: 17 };
// Softer, brings in the note.
const FIRST_SPRING = { stiffness: 90, damping: 12 };

type Options = {
  // Everything that moves. The note has to be its last element.
  content: HTMLElement;
  // How often somebody reached the end. The note has to be there after 1 and
  // gone after 0, before this returns.
  onCount: (count: number) => void;
};

// The page ends as usual. Only who keeps scrolling there gets to the note, and
// from then on the page bounces. Returns a function that stops listening.
export function bounceAtEnd({ content, onCount }: Options) {
  const page = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let count = 0;
  let countedAt = 0;
  let pulled = 0;
  let lastPush = -Infinity;
  let lastEvent = -Infinity;
  let startedAtEnd = false;
  let holdUntil = 0;
  // How far the content is moved up, and how fast.
  let offset = 0;
  let speed = 0;
  let spring = SPRING;
  let frame = 0;
  let lastFrame = 0;
  let touchY = 0;
  let touching = false;
  let touchDone = false;
  // A finger brought in the note, but the page has not scrolled to it yet.
  let arriving = false;

  const atEnd = () => scrollY + innerHeight >= page.scrollHeight - 1;

  function draw() {
    content.style.transform = offset ? `translateY(${-offset}px)` : "";
  }

  function swing(now: number) {
    // Small steps, so it moves the same at every frame rate.
    let time = Math.min(50, now - lastFrame) / 1000;
    lastFrame = now;
    for (; time > 0; time -= 0.004) {
      const step = Math.min(time, 0.004);
      speed += (-spring.stiffness * offset - spring.damping * speed) * step;
      offset += speed * step;
    }
    if (offset > MAX) {
      offset = MAX;
      speed = Math.min(0, speed);
    }
    const resting = Math.abs(offset) < 0.2 && Math.abs(speed) < 5;
    if (resting) offset = speed = 0;
    draw();
    frame = resting ? 0 : requestAnimationFrame(swing);
    if (!resting) return;
    spring = SPRING;
    hideOutOfView();
  }

  function startSwinging() {
    if (frame || touching) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(swing);
  }

  function setCount(value: number) {
    count = value;
    countedAt = performance.now();
    onCount(value);
  }

  // Whoever comes back later starts from the beginning.
  function hideOutOfView() {
    if (atEnd()) arriving = false;
    if (!count || offset || arriving) return;
    const top = content.lastElementChild!.getBoundingClientRect().top;
    if (top >= innerHeight || scrollY <= 0) setCount(0);
  }

  // Jumps to the new end of the page, but moves the content back by the same
  // distance. So nothing changes until the spring brings in the note.
  function showNote() {
    const before = scrollY;
    setCount(1);
    scrollTo({ top: page.scrollHeight, behavior: "instant" });
    pulled = 0;
    if (reduce.matches) return;
    offset = before - scrollY;
    speed = 0;
    spring = FIRST_SPRING;
    holdUntil = performance.now() + HOLD;
    draw();
    startSwinging();
  }

  // Without the jump of showNote: Safari on the iPhone scrolls and moves the
  // content in different frames, so the page would flicker up and down.
  function showNoteByTouch() {
    setCount(1);
    pulled = 0;
    arriving = true;
  }

  // Before there is a note.
  function pull(distance: number, show = showNote) {
    const now = performance.now();
    pulled = (now - lastPush > RESET ? 0 : pulled) + distance;
    lastPush = now;
    if (pulled >= THRESHOLD) show();
  }

  function countBounce(newMovement: boolean) {
    const wait = newMovement ? BOUNCE : NEXT;
    if (performance.now() - countedAt >= wait) setCount(count + 1);
  }

  // The further the page has moved, the harder it gets.
  const resistance = () => Math.max(0, 1 - Math.max(0, offset) / MAX);

  // For the wheel and the keyboard.
  function push(event: Event, distance: number) {
    const now = performance.now();
    const newMovement = now - lastEvent > PAUSE;
    lastEvent = now;
    if (newMovement) {
      startedAtEnd = atEnd();
      if (spring === SPRING) holdUntil = 0;
    }
    if (now < holdUntil) return event.preventDefault();
    if (distance <= 0 || !atEnd()) return;
    if (!count) {
      // Whoever arrives here quickly should stop at the end first.
      if (startedAtEnd) pull(distance);
      return;
    }
    event.preventDefault();
    countBounce(newMovement);
    if (reduce.matches) return;
    speed += Math.min(distance, 150) * 14 * resistance();
    startSwinging();
  }

  function handleWheel(event: WheelEvent) {
    // With Ctrl the wheel zooms.
    if (held || event.ctrlKey || inTerminal(event)) return;
    push(event, event.deltaY);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const { key, target, ctrlKey, altKey, shiftKey, metaKey } = event;
    if (ctrlKey || altKey || shiftKey || metaKey || inTerminal(event)) return;
    if (!KEYS.includes(key)) return;
    // There the space key clicks.
    if (key === " " && target instanceof Element && target.closest("button")) {
      return;
    }
    push(event, KEY_DISTANCE);
  }

  function handleTouchStart(event: TouchEvent) {
    touchY = event.touches[0].clientY;
    startedAtEnd = atEnd();
    touchDone = arriving = false;
  }

  function handleTouchMove(event: TouchEvent) {
    if (held || event.touches.length > 1 || inTerminal(event)) return;
    const { clientY } = event.touches[0];
    const distance = touchY - clientY;
    touchY = clientY;
    const down = distance > 0 && atEnd();
    if (!touchDone && !down && !touching) return;
    if (event.cancelable) event.preventDefault();
    if (touchDone) return;
    if (!count) {
      if (!startedAtEnd) return;
      pull(distance * TOUCH_FACTOR, showNoteByTouch);
      // The finger that brought in the note does not move it yet.
      touchDone = count > 0;
      return;
    }
    if (down) countBounce(!touching);
    if (reduce.matches) return;
    touching = true;
    cancelAnimationFrame(frame);
    frame = speed = 0;
    spring = SPRING;
    const share = distance > 0 ? resistance() : 1;
    offset = Math.max(0, offset + distance * 0.6 * share);
    draw();
  }

  function handleTouchEnd() {
    if (arriving) {
      const behavior = reduce.matches ? "instant" : "smooth";
      scrollTo({ top: page.scrollHeight, behavior });
    }
    if (!touching) return;
    touching = false;
    startSwinging();
  }

  addEventListener("wheel", handleWheel, { passive: false });
  addEventListener("keydown", handleKeyDown);
  addEventListener("scroll", hideOutOfView);
  addEventListener("touchstart", handleTouchStart, { passive: true });
  addEventListener("touchmove", handleTouchMove, { passive: false });
  addEventListener("touchend", handleTouchEnd);
  addEventListener("touchcancel", handleTouchEnd);
  return () => {
    cancelAnimationFrame(frame);
    content.style.transform = "";
    removeEventListener("wheel", handleWheel);
    removeEventListener("keydown", handleKeyDown);
    removeEventListener("scroll", hideOutOfView);
    removeEventListener("touchstart", handleTouchStart);
    removeEventListener("touchmove", handleTouchMove);
    removeEventListener("touchend", handleTouchEnd);
    removeEventListener("touchcancel", handleTouchEnd);
  };
}
