"use client";

import { useEffect, useRef } from "react";

/**
 * Main buttons (.btn-primary) are coated in something sticky: touch one with the mouse and black strands
 * cling to the cursor, stretch, slide round the edge after it and snap. Drawn on one canvas that ignores
 * the pointer, so buttons and everything under the strands stay clickable. Mouse only; off for reduced motion.
 */
const STRANDS = 13;
const NODES = 9;
const STEP = 1 / 90;

type Point = { x: number; y: number; px: number; py: number };
type Strand = {
  points: Point[];
  /** "both": button to finger. "button" and "finger": what is left on each after a snap. */
  held: "both" | "button" | "finger";
  /** Place on the button's edge, in px along it, and its distance from the spot nearest the cursor. */
  at: number;
  offset: number;
  finger: [number, number];
  rest: number;
  slack: number;
  limit: number;
  width: number;
};

const between = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** The pill's outline: position and outward direction at `s` px clockwise from the top left. */
function outline(box: DOMRect) {
  const r = box.height / 2;
  const flat = Math.max(0, box.width - box.height);
  const arc = Math.PI * r;
  const length = 2 * (flat + arc);
  const cy = box.top + r;
  const left = box.left + r;
  const right = left + flat;
  return {
    length,
    at(s: number) {
      s = ((s % length) + length) % length;
      if (s < flat) return { x: left + s, y: box.top, nx: 0, ny: -1 };
      s -= flat;
      if (s < arc) return { x: right + Math.sin(s / r) * r, y: cy - Math.cos(s / r) * r, nx: Math.sin(s / r), ny: -Math.cos(s / r) };
      s -= arc;
      if (s < flat) return { x: right - s, y: box.bottom, nx: 0, ny: 1 };
      s -= flat;
      return { x: left - Math.sin(s / r) * r, y: cy + Math.cos(s / r) * r, nx: -Math.sin(s / r), ny: Math.cos(s / r) };
    },
    nearest(x: number, y: number) {
      if (x > right) return flat + r * Math.atan2(x - right, cy - y);
      if (x < left) return 2 * flat + arc + r * Math.atan2(left - x, y - cy);
      return y < cy ? x - left : flat + arc + right - x;
    },
    distance: (x: number, y: number) => Math.hypot(x - clamp(x, left, right), y - cy) - r,
  };
}

export function StickyButtons() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx) return;

    let button: HTMLElement | null = null;
    let strands: Strand[] = [];
    let frame = 0;
    let before = 0;
    let owed = 0;
    // Seconds since the cursor last touched the button. The strands tire and snap one by one.
    let ink = "";
    let apart = 0;
    const mouse = { x: 0, y: 0 };
    // How far the button is dragged after the cursor.
    const drag = { x: 0, y: 0, vx: 0, vy: 0 };

    const covered = (b: HTMLElement) => !!b.closest<HTMLElement>('[data-hero="copy"]')?.style.filter;

    function snap(s: Strand) {
      const cut = clamp(Math.round(between(2, 6)), 1, NODES - 2);
      const piece = (from: number, to: number): Point[] =>
        Array.from({ length: NODES }, (_, i) => {
          const k = from + ((to - from) * i) / (NODES - 1);
          const a = s.points[Math.floor(k)];
          const b = s.points[Math.ceil(k)];
          const f = k % 1;
          const x = a.x + (b.x - a.x) * f;
          const y = a.y + (b.y - a.y) * f;
          return { x, y, px: x, py: y };
        });
      const share = cut / (NODES - 1);
      strands.push({ ...s, held: "finger", points: piece(NODES - 1, cut), rest: s.rest * (1 - share) });
      s.points = piece(0, cut);
      s.rest *= share;
      s.held = "button";
    }

    function letGo() {
      for (const s of [...strands]) if (s.held === "both") snap(s);
    }

    function touch(b: HTMLElement) {
      if (button && button !== b) {
        letGo();
        button.style.translate = "";
        strands = strands.filter((s) => s.held === "finger");
      }
      button = b;
      ink = getComputedStyle(b).getPropertyValue("--goo");
      const box = b.getBoundingClientRect();
      const edge = outline(box);
      const near = edge.nearest(mouse.x, mouse.y);
      const size = clamp(box.height / 60, 0.8, 1.15);
      for (let i = strands.filter((s) => s.held === "both").length; i < STRANDS; i++) {
        const offset = ((i + 0.5) / STRANDS - 0.5) * 150 * size + between(-7, 7);
        const root = edge.at(near + offset);
        const thick = i % 3 === 0;
        strands.push({
          held: "both",
          at: near + offset,
          offset,
          finger: [between(-4, 4), between(1, 15)],
          points: Array.from({ length: NODES }, (_, k) => {
            const x = root.x + ((mouse.x - root.x) * k) / (NODES - 1);
            const y = root.y + ((mouse.y - root.y) * k) / (NODES - 1);
            return { x, y, px: x, py: y };
          }),
          rest: 0,
          slack: Math.random() < 0.3 ? between(1.2, 1.6) : between(1, 1.12),
          limit: between(95, 235) * size,
          width: thick ? between(2.4, 3.6) : between(0.9, 1.8),
        });
      }
      if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    function step(edge: ReturnType<typeof outline>) {
      const near = edge.nearest(mouse.x, mouse.y);
      const away = Math.max(0, edge.distance(mouse.x, mouse.y));
      apart = away ? apart + STEP : 0;
      for (const s of [...strands]) {
        const p = s.points;
        const end = NODES - 1;

        if (s.held !== "finger") {
          // Slide along the edge after the cursor, bunching up as it gets further away.
          const goal = near + s.offset * (1 - 0.45 * clamp(away / 200, 0, 1));
          let gap = (goal - s.at) % edge.length;
          if (gap > edge.length / 2) gap -= edge.length;
          if (gap < -edge.length / 2) gap += edge.length;
          if (s.held === "both") s.at += clamp(gap * 0.05, -7, 7);
          Object.assign(p[0], edge.at(s.at));
        } else {
          p[0].x = mouse.x + s.finger[0];
          p[0].y = mouse.y + s.finger[1];
        }
        if (s.held === "both") {
          p[end].x = mouse.x + s.finger[0];
          p[end].y = mouse.y + s.finger[1];
          const span = Math.hypot(p[end].x - p[0].x, p[end].y - p[0].y);
          if (apart > 1.6) s.limit *= 0.99;
          if (span > s.limit) {
            snap(s);
            continue;
          }
          s.rest += (span * s.slack - s.rest) * 0.12;
        } else {
          s.rest *= s.held === "button" ? 0.955 : 0.975;
        }

        const last = s.held === "both" ? end - 1 : end;
        for (let i = 1; i <= last; i++) {
          const n = p[i];
          const vx = (n.x - n.px) * 0.955;
          const vy = (n.y - n.py) * 0.955;
          n.px = n.x;
          n.py = n.y;
          n.x += vx;
          n.y += vy + 0.11;
        }
        const link = s.rest / end;
        for (let pass = 0; pass < 5; pass++) {
          for (let i = 0; i < end; i++) {
            const a = p[i];
            const b = p[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 0.001;
            if (d <= link) continue; // threads pull but never push
            const fixedA = i === 0;
            const fixedB = s.held === "both" && i + 1 === end;
            const k = (d - link) / d / (fixedA || fixedB ? 1 : 2);
            if (!fixedA) {
              a.x += dx * k;
              a.y += dy * k;
            }
            if (!fixedB) {
              b.x -= dx * k;
              b.y -= dy * k;
            }
          }
        }
      }
      strands = strands.filter((s) => s.held === "both" || s.rest > 2.5);

      // The button leans towards the cursor and springs back.
      const pull = strands.filter((s) => s.held === "both").length / STRANDS;
      const root = edge.at(near);
      const lean = clamp(away / 22, 0, 6) * pull;
      drag.vx = (drag.vx + (root.nx * lean - drag.x) * 0.05) * 0.86;
      drag.vy = (drag.vy + (root.ny * lean - drag.y) * 0.05) * 0.86;
      drag.x += drag.vx;
      drag.y += drag.vy;
    }

    function thread(p: Point[], width: number, tail: boolean) {
      for (let i = 0; i < NODES - 1; i++) {
        const a = i ? { x: (p[i - 1].x + p[i].x) / 2, y: (p[i - 1].y + p[i].y) / 2 } : p[0];
        const b = i < NODES - 2 ? { x: (p[i].x + p[i + 1].x) / 2, y: (p[i].y + p[i + 1].y) / 2 } : p[NODES - 1];
        const t = i / (NODES - 2);
        // Thicker at the root, thinnest two thirds along; a loose end gathers into a drop.
        ctx!.lineWidth = width * (0.75 + 0.9 * (1 - t) ** 3 + (tail ? 0.6 * t ** 4 : 0.25 * t ** 3));
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.quadraticCurveTo(p[i].x, p[i].y, b.x, b.y);
        ctx!.stroke();
      }
    }

    function paint(box: DOMRect, edge: ReturnType<typeof outline>) {
      const c = ctx!;
      const joined = strands.filter((s) => s.held === "both").sort((a, b) => a.offset - b.offset);
      c.lineCap = "round";

      // Soft shadow on the page
      c.save();
      c.translate(7, 11);
      c.strokeStyle = "rgb(16 29 53 / 0.045)";
      c.lineJoin = "round";
      for (const s of strands) {
        c.lineWidth = s.width + 3;
        c.beginPath();
        c.moveTo(s.points[0].x, s.points[0].y);
        for (const p of s.points) c.lineTo(p.x, p.y);
        c.stroke();
      }
      c.restore();

      c.strokeStyle = c.fillStyle = ink;
      // Fine webs between neighbouring strands
      c.lineWidth = 0.6;
      c.beginPath();
      for (let i = 0; i + 1 < joined.length; i += 2) {
        for (const k of [2, 4]) {
          const a = joined[i].points[k];
          const b = joined[i + 1].points[k + (i % 4 ? 1 : 0)];
          c.moveTo(a.x, a.y);
          c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 5, b.x, b.y);
        }
      }
      c.stroke();

      for (const s of strands) {
        thread(s.points, s.width, s.held !== "both");
        if (s.held === "finger") continue;
        // The coating is drawn up into a cone where the strand leaves the button.
        const r = edge.at(s.at);
        const n = s.points[1];
        const d = Math.hypot(n.x - r.x, n.y - r.y) || 1;
        const reach = Math.min(d, 7 + s.width * 3) * clamp(s.rest / 14, 0, 1);
        const base = 4 + s.width * 2;
        const tx = -r.ny;
        const ty = r.nx;
        const ix = r.x - r.nx * 1.5;
        const iy = r.y - r.ny * 1.5;
        const tipX = r.x + ((n.x - r.x) / d) * reach;
        const tipY = r.y + ((n.y - r.y) / d) * reach;
        c.beginPath();
        c.moveTo(ix - tx * base, iy - ty * base);
        c.quadraticCurveTo(r.x + r.nx, r.y + r.ny, tipX, tipY);
        c.quadraticCurveTo(r.x + r.nx, r.y + r.ny, ix + tx * base, iy + ty * base);
        c.fill();
      }

      // Wet highlight along the thicker strands
      c.strokeStyle = "rgb(255 255 255 / 0.4)";
      c.lineWidth = 0.7;
      for (const s of strands) {
        if (s.width < 2.2 || s.rest < 30) continue;
        const [, a, b, d] = s.points;
        c.beginPath();
        c.moveTo(a.x - 0.7, a.y - 0.4);
        c.quadraticCurveTo(b.x - 0.7, b.y - 0.4, (b.x + d.x) / 2 - 0.7, (b.y + d.y) / 2 - 0.4);
        c.stroke();
      }

      button!.style.setProperty("--gx", `${clamp(((mouse.x - box.left) / box.width) * 100, 0, 100)}%`);
      button!.style.setProperty("--gy", `${clamp(((mouse.y - box.top) / box.height) * 100, 0, 100)}%`);
    }

    function draw(now: number) {
      frame = 0;
      if (!button) return;
      if (!button.isConnected || covered(button)) letGo();
      const box = button.getBoundingClientRect();
      const edge = outline(box);
      owed = Math.min(owed + (now - before) / 1000, STEP * 5);
      before = now;
      for (; owed >= STEP; owed -= STEP) step(edge);

      const scale = Math.min(2, devicePixelRatio);
      const w = document.documentElement.clientWidth;
      const h = document.documentElement.clientHeight;
      if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) {
        el.width = Math.round(w * scale);
        el.height = Math.round(h * scale);
      }
      const c = ctx!;
      c.setTransform(scale, 0, 0, scale, 0, 0);
      c.clearRect(0, 0, w, h);
      c.save();
      // Never draw over the button itself, so its label stays readable.
      c.beginPath();
      c.rect(0, 0, w, h);
      c.roundRect(box.left + 1, box.top + 1, box.width - 2, box.height - 2, box.height / 2);
      c.clip("evenodd");
      paint(box, edge);
      c.restore();

      const joined = strands.some((s) => s.held === "both");
      button.style.translate = `${drag.x.toFixed(2)}px ${drag.y.toFixed(2)}px`;
      button.toggleAttribute("data-pulled", joined);
      document.documentElement.toggleAttribute("data-stuck", joined && edge.distance(mouse.x, mouse.y) > 0);
      if (strands.length || Math.hypot(drag.x, drag.y, drag.vx, drag.vy) > 0.05) frame = requestAnimationFrame(draw);
      else rest();
    }

    function rest() {
      cancelAnimationFrame(frame);
      frame = 0;
      strands = [];
      if (button) {
        button.style.translate = "";
        button.removeAttribute("data-pulled");
      }
      button = null;
      document.documentElement.removeAttribute("data-stuck");
      el.width = el.height = 0;
    }

    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse" || still.matches) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      const over = e.target instanceof Element ? e.target.closest<HTMLElement>(".btn-primary") : null;
      if (over && !covered(over)) touch(over);
    }

    document.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", letGo);
    still.addEventListener("change", rest);
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", letGo);
      still.removeEventListener("change", rest);
      rest();
    };
  }, []);

  return <canvas ref={canvas} className="strands" width={0} height={0} aria-hidden="true" />;
}
