"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

/** Files in public/objects, drawn by scripts/objects. */
const objects = ["carton", "helmet", "pin", "danfo", "orb", "stopwatch", "rider", "truck", "coin", "scanner", "phone", "cone"];

// Sizes in em, relative to the heading.
const SIZE = 0.98;
const STEP = 0.8;

type Letter = { object?: string; on: boolean; shift: number; turn: number };

/**
 * Heading text whose letters turn into delivery objects under a mouse pointer.
 * Wrap a phrase in *asterisks* for the blue italic. Touch and reduced motion leave the text as it is.
 */
export function PlayText({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const [letters, setLetters] = useState<Record<number, Letter>>({});
  const centre = useRef(-1);
  const turn = useRef(0);

  // Load the objects before the first hover, once the page is quiet.
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const id = setTimeout(() => objects.forEach((o) => (new Image().src = `/objects/${o}.webp`)), 2500);
    return () => clearTimeout(id);
  }, []);

  function clear() {
    if (centre.current < 0) return;
    centre.current = -1;
    setLetters((all) =>
      Object.fromEntries(Object.entries(all).map(([i, l]) => [i, { ...l, on: false, shift: 0 }])),
    );
  }

  function move(e: PointerEvent) {
    const el = root.current;
    if (!el || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const em = parseFloat(getComputedStyle(el).fontSize);
    const box = el.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;

    // Offsets ignore transforms, so these are the letters' resting places.
    const spots = [...el.querySelectorAll<HTMLElement>("[data-letter]")].map((n, i) => ({
      i,
      word: n.parentElement,
      x: n.offsetLeft + n.offsetWidth / 2,
      y: n.offsetTop + n.offsetHeight / 2,
      w: n.offsetWidth,
    }));
    const lineY = spots.reduce((a, b) => (Math.abs(b.y - py) < Math.abs(a.y - py) ? b : a)).y;
    const line = spots.filter((s) => Math.abs(s.y - lineY) < em * 0.3);
    const near = line.reduce((a, b) => (Math.abs(b.x - px) < Math.abs(a.x - px) ? b : a));
    if (Math.abs(near.x - px) > em * 0.6 || Math.abs(lineY - py) > em * 0.6) return clear();
    if (near.i === centre.current) return;
    centre.current = near.i;

    const cluster = line.filter((s) => s.word === near.word && Math.abs(s.i - near.i) <= 1);
    const first = cluster[0];
    const last = cluster[cluster.length - 1];
    const middle = (first.x - first.w / 2 + last.x + last.w / 2) / 2;
    const room = (cluster.length - 1) * STEP * em + SIZE * em;
    const push = Math.max(0, (room - (last.x + last.w / 2 - first.x + first.w / 2)) / 2);

    setLetters((all) => {
      const next: Record<number, Letter> = {};
      for (const s of spots) {
        const was = all[s.i];
        const place = cluster.indexOf(s);
        if (place >= 0) {
          const target = middle + (place - (cluster.length - 1) / 2) * STEP * em;
          next[s.i] = {
            // A letter that stays under the pointer keeps its object.
            object: was?.on ? was.object : objects[turn.current++ % objects.length],
            on: true,
            shift: target - s.x,
            turn: [-8, 5, 10][place % 3],
          };
        } else {
          const shift = !line.includes(s) ? 0 : s.i < first.i ? -push : push;
          next[s.i] = { object: was?.object, on: false, shift, turn: 0 };
        }
      }
      return next;
    });
  }

  let index = 0;
  const words = (part: string) =>
    part.split(/(\s+)/).map((word, w) =>
      !word.trim() ? (
        <Fragment key={w}>{word}</Fragment>
      ) : (
        <span className="play-word" key={w}>
          {[...word].map((c) => {
            const i = index++;
            const l = letters[i];
            return (
              <span
                key={i}
                data-letter=""
                data-on={l?.on || undefined}
                style={l && ({ "--shift": `${l.shift}px`, "--turn": `${l.turn}deg` } as CSSProperties)}
              >
                <span>{c}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {l?.object && <img key={l.object} src={`/objects/${l.object}.webp`} alt="" width={256} height={256} />}
              </span>
            );
          })}
        </span>
      ),
    );

  return (
    <span className="play" ref={root} onPointerMove={move} onPointerLeave={clear}>
      <span className="visually-hidden">{text.replaceAll("*", "")}</span>
      <span aria-hidden="true">
        {text.split("*").map((part, i) => (i % 2 ? <em key={i}>{words(part)}</em> : <Fragment key={i}>{words(part)}</Fragment>))}
      </span>
    </span>
  );
}
