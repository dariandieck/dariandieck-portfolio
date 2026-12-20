import type { ComponentProps, MouseEvent } from "react";
import { pageTransition } from "../lib/pageTransition";
import "./PageLink.css";

type Props = Omit<ComponentProps<"a">, "href" | "onClick"> & {
  to: string;
  navigate: (path: string) => void;
  // Runs the transition the other way round.
  back?: boolean;
};

// A link to another page of this site, with the sliding transition.
export function PageLink({ to, navigate, back = false, ...props }: Props) {
  function handleClick(event: MouseEvent) {
    // Leave "open in new tab" and the like to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void pageTransition(() => navigate(to), back);
  }

  return <a {...props} href={to} onClick={handleClick} />;
}
