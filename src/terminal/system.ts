// What uname shows about the browser of the visitor. Only read when somebody
// asks for it and only shown to them, never sent or stored.

export const buildDate =
  __GIT_HISTORY__.commits[__COMMIT_HASH__]?.date ?? "unknown";

// The engine is what the terminal really runs on, like a kernel. On an iPhone
// this is WebKit in every browser, those do not have Chrome or Gecko/ in there.
export function engine() {
  const { userAgent } = navigator;
  if (/Gecko\/\d/.test(userAgent)) return "Gecko";
  if (/Chrome\/\d/.test(userAgent)) return "Blink";
  if (/AppleWebKit\/\d/.test(userAgent)) return "WebKit";
  return "unknown";
}
