export type Page = {
  path: string;
  // Cloudflare only answers with status 200 if there is a file for the address,
  // and sends 404.html for all others.
  file: string;
  // The official address for search engines. Pages without one stay out of the
  // sitemap.
  url?: string;
  title: string;
  // For search engines and the preview of shared links.
  description: string;
};

export const home: Page = {
  path: "/",
  file: "index.html",
  url: "https://dariandieck.com/",
  title: "Darian Dieck",
  description:
    "Darian Dieck, Data Science & AI student at DHBW Ravensburg. I work on machine learning and empirical research.",
};

// The text on the start page.
export const about =
  "I work on AI, machine learning and empirical research, mostly with Python and PyTorch. Or in other words: I try things out and see what works.";

const portfolio: Page = {
  path: "/portfolio",
  file: "portfolio.html",
  url: "https://dariandieck.com/portfolio",
  title: "Portfolio | Darian Dieck",
  description:
    "What I have built so far: machine learning experiments, a study of AI hype, a card game about Python libraries and a stream deck made from an old phone.",
};

const notFound: Page = {
  path: "/404",
  file: "404.html",
  title: "Page not found | Darian Dieck",
  description: "This page does not exist.",
};

export const pages = [home, portfolio, notFound];

export const findPage = (path: string) =>
  pages.find((page) => page.path === path) ?? notFound;
