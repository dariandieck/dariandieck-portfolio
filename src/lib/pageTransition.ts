import { flushSync } from "react-dom";
import "./pageTransition.css";

// Slides the new page in over the old one, from the bottom, with back from the
// top. Browsers without view transitions change the page at once.
export async function pageTransition(swap: () => void, back = false) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !document.startViewTransition) return swap();

  const transition = document.startViewTransition(() => flushSync(swap));
  try {
    await transition.ready;
  } catch {
    // Skipped, for example in a background tab. The page still changes.
    return transition.updateCallbackDone;
  }
  document.documentElement.animate(
    { translate: [back ? "0 -100%" : "0 100%", "0 0"] },
    {
      duration: 500,
      easing: "cubic-bezier(0.7, 0, 0.3, 1)",
      pseudoElement: "::view-transition-new(root)",
    },
  );
  await transition.finished;
}
