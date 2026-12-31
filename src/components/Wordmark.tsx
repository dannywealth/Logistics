"use client";

import { useRef, type PointerEvent } from "react";
import { site } from "@/content/site";

// 5x7 letterforms, one number per row (bits left to right).
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 19, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 27, 17], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], " ": [0, 0, 0, 0, 0, 0, 0],
};

/** The company name stacked out of small parcels. They shift away from the pointer. */
export function Wordmark() {
  const svg = useRef<SVGSVGElement>(null);
  const letters = [...site.name.toUpperCase()].filter((c) => FONT[c]);
  const cells = letters.flatMap((c, l) =>
    FONT[c].flatMap((bits, y) => [0, 1, 2, 3, 4].filter((x) => bits & (16 >> x)).map((x) => [l * 6 + x, y] as const)),
  );
  const cols = letters.length * 6 - 1;

  function push(e: PointerEvent) {
    const el = svg.current;
    if (!el || e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * cols;
    const py = ((e.clientY - r.top) / r.height) * 7;
    el.querySelectorAll<SVGRectElement>("rect").forEach((rect, i) => {
      const [x, y] = cells[i];
      const dx = x + 0.5 - px;
      const dy = y + 0.5 - py;
      const d = Math.hypot(dx, dy);
      const f = Math.max(0, 1 - d / 2.6);
      rect.style.transform = f ? `translate(${(dx / (d || 1)) * f * 9}px, ${(dy / (d || 1)) * f * 9}px) rotate(${f * dx * 24}deg)` : "";
    });
  }
  const settle = () => svg.current?.querySelectorAll<SVGRectElement>("rect").forEach((r) => (r.style.transform = ""));

  return (
    <svg ref={svg} className="wordmark" viewBox={`0 0 ${cols * 10} 70`} aria-hidden="true" onPointerMove={push} onPointerLeave={settle}>
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x * 10 + 0.5} y={y * 10 + 0.5} width="9" height="9" rx="1.6" />
      ))}
    </svg>
  );
}
