import { dependencies } from "../../package.json";

// What uname and neofetch show about the browser of the visitor. Only read when
// somebody asks for it and only shown to them, never sent or stored.

export const buildDate =
  __GIT_HISTORY__.commits[__COMMIT_HASH__]?.date ?? "unknown";

// The engine is what the terminal really runs on, like a kernel. On an iPhone
// every browser uses WebKit, and none of them says Chrome/ or Gecko/ there.
export function engine() {
  const { userAgent } = navigator;
  if (/Gecko\/\d/.test(userAgent)) return "Gecko";
  if (/Chrome\/\d/.test(userAgent)) return "Blink";
  if (/AppleWebKit\/\d/.test(userAgent)) return "WebKit";
  return "unknown";
}

// Most browsers also name others, so the order matters.
const BROWSERS: [string, RegExp][] = [
  ["Edge", /Edg(?:A|iOS)?\/(\d+)/],
  ["Opera", /OPR\/(\d+)/],
  ["Samsung Internet", /SamsungBrowser\/(\d+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/],
  ["Chrome", /(?:Chrome|CriOS)\/(\d+)/],
  ["Safari", /Version\/(\d+).*Safari\//],
];

export function browser() {
  for (const [name, pattern] of BROWSERS) {
    const version = pattern.exec(navigator.userAgent)?.[1];
    if (version) return `${name} ${version}`;
  }
  return "unknown";
}

export function resolution() {
  const scale = Math.round(devicePixelRatio * 100) / 100;
  return `${screen.width}x${screen.height}${scale === 1 ? "" : ` @${scale}x`}`;
}

export const packages = Object.keys(dependencies).length;

// Since the page was loaded.
export function uptime() {
  const seconds = Math.floor(performance.now() / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours > 0) return `${hours} h ${minutes % 60} min`;
  return minutes > 0 ? `${minutes} min` : `${seconds} s`;
}

export function loadTime() {
  const [page] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  return page?.loadEventEnd
    ? `${(page.loadEventEnd / 1000).toFixed(2)} s`
    : "unknown";
}

// Columns and rows, which change when somebody resizes the window.
export function terminalSize() {
  const output = document.querySelector(".terminal-output");
  const context = document.createElement("canvas").getContext("2d");
  if (!output || !context) return "unknown";
  const { font, lineHeight, paddingLeft, paddingTop } = getComputedStyle(output);
  context.font = font;
  const width = output.clientWidth - 2 * parseFloat(paddingLeft);
  const height = output.clientHeight - 2 * parseFloat(paddingTop);
  const columns = Math.floor(width / context.measureText("0").width);
  return `${columns}x${Math.floor(height / parseFloat(lineHeight))}`;
}
