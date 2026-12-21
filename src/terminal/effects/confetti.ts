import type { Stage } from "../shell";

const COUNT = 180;
const GRAVITY = 1300; // Pixels per second, every second.
const DRAG = 2.2; // Paper falls slowly.
// The colors of the website, see index.css. Most pieces have the strongest one.
const COLORS = ["--text", "--text", "--muted", "--line"];

// Throws confetti out of the top of the terminal, over the whole page.
export function confetti({ terminal, print }: Stage) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return print("*  .  *  confetti  *  .  *");
  }
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  canvas.style.cssText =
    "position: fixed; inset: 0; z-index: 3; width: 100%; height: 100%; pointer-events: none;";
  context.scale(devicePixelRatio, devicePixelRatio);
  document.body.append(canvas);

  const theme = getComputedStyle(document.documentElement);
  const colors = COLORS.map((name) => theme.getPropertyValue(name));
  const box = terminal.getBoundingClientRect();
  let pieces = Array.from({ length: COUNT }, (_, i) => {
    const angle = (Math.random() - 0.5) * 2.4;
    const speed = 500 + Math.random() * 1300;
    return {
      x: box.left + box.width * (0.35 + Math.random() * 0.3),
      y: box.top,
      speedX: Math.sin(angle) * speed,
      speedY: -Math.cos(angle) * speed,
      size: 5 + Math.random() * 6,
      turn: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 12,
      color: colors[i % colors.length],
    };
  });

  let last = performance.now();
  requestAnimationFrame(function draw(now) {
    // Not further than a few frames at once, also after a pause of the tab.
    const seconds = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    context.clearRect(0, 0, innerWidth, innerHeight);
    for (const piece of pieces) {
      const slower = Math.exp(-DRAG * seconds);
      piece.speedX *= slower;
      piece.speedY = piece.speedY * slower + GRAVITY * seconds;
      piece.x += piece.speedX * seconds;
      piece.y += piece.speedY * seconds;
      piece.turn += piece.spin * seconds;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.turn);
      // Getting narrow and wide again looks like tumbling.
      context.scale(Math.cos(piece.turn * 1.7), 1);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size, piece.size, piece.size * 2);
      context.restore();
    }
    pieces = pieces.filter(({ y, size }) => y < innerHeight + size);
    if (pieces.length > 0) requestAnimationFrame(draw);
    else canvas.remove();
  });
}
