import { flushSync } from "react-dom";

const COVER = "page-cover";

// Slides a cover in from the bottom, swaps the page underneath, then slides the
// cover out at the top. With back it moves from top to bottom.
export async function pageTransition(swap: () => void, back = false) {
  if (document.querySelector(`.${COVER}`)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();

  const [start, end] = back ? ["0 -100%", "0 100%"] : ["0 100%", "0 -100%"];
  const cover = document.createElement("div");
  cover.className = COVER;
  document.body.append(cover);

  await cover.animate(
    { translate: [start, "0 0"] },
    { duration: 450, easing: "cubic-bezier(0.7, 0, 0.3, 1)" },
  ).finished;

  flushSync(swap);

  await cover.animate(
    { translate: ["0 0", end] },
    { duration: 450, easing: "cubic-bezier(0.7, 0, 0.3, 1)" },
  ).finished;
  cover.remove();
}
