import type { Stage } from "../shell";

const PARTS = "h1, h2, p, a, button, .picture, .project ul";

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

// Lets everything on the screen but the terminal fall down and puts it back
// after a while. Only moves things, nothing is ever removed.
export async function collapse({ print }: Stage) {
  const root = document.getElementById("root");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const falls = root && !reduce ? visibleParts(root).map(fall) : [];
  // Otherwise the fallen parts would make the page longer.
  if (root) root.style.overflow = "clip";
  try {
    await finished(falls);
    print("Everything is gone. Well done.");
    await wait(1500);
    print("Restoring from backup...");
    await wait(1000);
    for (const animation of falls) {
      animation.updatePlaybackRate(-1.6);
      animation.play();
    }
    await finished(falls);
    print("Done. Please do not do that again.");
  } finally {
    for (const animation of falls) animation.cancel();
    if (root) root.style.overflow = "";
  }
}

const finished = (animations: Animation[]) =>
  Promise.allSettled(animations.map((animation) => animation.finished));

function visibleParts(root: HTMLElement) {
  const parts = [...root.querySelectorAll<HTMLElement>(PARTS)].filter(
    (part) => {
      const { top, bottom } = part.getBoundingClientRect();
      return bottom > 0 && top < innerHeight && !part.closest(".terminal");
    },
  );
  // A link in a paragraph falls together with it.
  return parts.filter((part) => !part.parentElement?.closest(PARTS));
}

function fall(part: HTMLElement) {
  const { top } = part.getBoundingClientRect();
  const x = (Math.random() - 0.5) * 160;
  const turn = (Math.random() - 0.5) * 90;
  const depth = innerHeight - top + part.offsetHeight + part.offsetWidth / 2;
  return part.animate(
    [
      { transform: "none", easing: "ease-out" },
      // Comes loose on one side first.
      { transform: `rotate(${turn / 12}deg)`, offset: 0.2, easing: "ease-in" },
      { transform: `translate(${x}px, ${depth}px) rotate(${turn}deg)` },
    ],
    { duration: 1100, delay: Math.random() * 900, fill: "both" },
  );
}
