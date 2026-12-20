import { useEffect, useRef } from "react";
import { PageLink } from "./PageLink";
import "./Footer.css";

// How far from its text a link lights up, in rem.
const NEAR_X = 9;
const NEAR_Y = 4;

export function Footer({ navigate }: { navigate: (path: string) => void }) {
  const footerRef = useRef<HTMLElement>(null);

  // Measured instead of an invisible area around each link: such an area would
  // catch the clicks meant for the page above, and the areas may overlap.
  useEffect(() => {
    const links = footerRef.current?.querySelectorAll("a") ?? [];
    let pointer: { x: number; y: number } | null = null;

    function update() {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      for (const link of links) {
        let near = false;
        if (pointer) {
          const { x, y } = pointer;
          const box = link.getBoundingClientRect();
          const dx = Math.max(box.left - x, 0, x - box.right);
          const dy = Math.max(box.top - y, 0, y - box.bottom);
          near = (dx / (NEAR_X * rem)) ** 2 + (dy / (NEAR_Y * rem)) ** 2 <= 1;
        }
        link.classList.toggle("near", near);
      }
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      update();
    }

    function leave() {
      pointer = null;
      update();
    }

    // Scrolling moves the links under a resting pointer.
    addEventListener("scroll", update, { passive: true });
    addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <footer className="site-footer" ref={footerRef}>
      <PageLink to="/imprint" navigate={navigate}>
        imprint
      </PageLink>
      <PageLink to="/privacy" navigate={navigate}>
        privacy policy
      </PageLink>
    </footer>
  );
}
