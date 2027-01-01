"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Holds the hero in place while the hill rises over the map and the text blurs, then lets go.
 * CSS decides when the hero is pinned (.hero-scroll is taller than .hero); without that, nothing moves.
 */
export function HeroScroll({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = track.current!;
    const part = (name: string) => el.querySelector<HTMLElement>(`[data-hero="${name}"]`)!;
    const [copy, scenery, hill] = ["copy", "stage", "hill"].map(part);
    const blurred = [copy, ...el.querySelectorAll<HTMLElement>('[data-hero="word"]')];
    const header = document.querySelector<HTMLElement>(".header");
    let shown = -1;
    let frame = 0;

    function draw() {
      frame = 0;
      const distance = el.offsetHeight - el.firstElementChild!.clientHeight;
      header?.toggleAttribute("data-past-hero", el.getBoundingClientRect().bottom < innerHeight * 0.92);
      const target = distance > 1 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / distance)) : 0;
      // Ease towards the scroll position so wheel steps look smooth.
      shown = shown < 0 || Math.abs(target - shown) < 0.002 ? target : shown + (target - shown) * 0.3;
      const blur = Math.max(0, shown - 0.3) / 0.7;
      hill.style.setProperty("--rise", String(shown));
      scenery.style.translate = shown ? `0 ${shown * 9}%` : "";
      const filter = blur ? `blur(${(blur * 9).toFixed(2)}px)` : "";
      for (const b of blurred) if (b.style.filter !== filter) b.style.filter = filter;
      if (shown !== target) frame = requestAnimationFrame(draw);
    }
    const queue = () => {
      frame ||= requestAnimationFrame(draw);
    };
    // Tabbing back to a button or field that the hill covers brings it into view.
    const uncover = (e: FocusEvent) => {
      if (shown > 0.1 && (e.target as HTMLElement).matches(":focus-visible")) scrollTo({ top: el.offsetTop });
    };
    draw();
    copy.addEventListener("focusin", uncover);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      header?.removeAttribute("data-past-hero");
      copy.removeEventListener("focusin", uncover);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section className="hero-scroll" ref={track}>
      <div className="hero">{children}</div>
    </section>
  );
}
