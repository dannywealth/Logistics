"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { servedCities } from "@/content/coverage";
import { MAP_HEIGHT, MAP_WIDTH, NIGERIA_DOTS, project } from "@/content/nigeria-dots";
import { place, roadPath, routes, stage, vehicles, type Layout } from "./heroRoutes";

const LAP = 34; // seconds from one city to the other
const layouts: Layout[] = ["wide", "tall"];
const WORD = "Delivering";

/** Deliveries on the map: hops between cities, in the order of servedCities. */
const [hub, ...others] = servedCities.map((c) => project(c.lat, c.lon));
const hops = others.map((to, i) => {
  const lift = Math.hypot(to.x - hub.x, to.y - hub.y) * 0.26;
  return { to, delay: -i * 1.7, path: `M${hub.x} ${hub.y}Q${(hub.x + to.x) / 2} ${(hub.y + to.y) / 2 - lift} ${to.x} ${to.y}` };
});

function parked(v: (typeof vehicles)[number]) {
  const style: Record<string, string | number> = { "--size": v.size };
  for (const layout of layouts) {
    const p = place(layout, v.route, v.start);
    style[`--x-${layout}`] = `${p.x.toFixed(2)}%`;
    style[`--y-${layout}`] = `${p.y.toFixed(2)}%`;
    style[`--frame-${layout}`] = `${p.frame.toFixed(2)}%`;
    style[`--tilt-${layout}`] = `${p.tilt.toFixed(1)}deg`;
    style[`--scale-${layout}`] = p.scale.toFixed(2);
  }
  return style as CSSProperties;
}

/** The big word, the map behind it and the vehicles on their roads. Decoration only: the real heading is below it. */
export function HeroStage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const cars = [...el.querySelectorAll<HTMLElement>(".vehicle")];
    const tall = matchMedia("(max-aspect-ratio: 1/1)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let before = 0;
    let time = 0;
    let visible = false;

    function drive(now: number) {
      time += Math.min(0.1, (now - before) / 1000);
      before = now;
      const layout = tall.matches ? "tall" : "wide";
      cars.forEach((car, i) => {
        const v = vehicles[i];
        const p = place(layout, v.route, (v.start + time / LAP) % 1);
        car.style.left = `${p.x}%`;
        car.style.top = `${p.y}%`;
        car.style.backgroundPositionX = `${p.frame}%`;
        car.style.rotate = `${p.tilt}deg`;
        car.style.scale = String(p.scale);
      });
      frame = requestAnimationFrame(drive);
    }
    function update() {
      cancelAnimationFrame(frame);
      const go = visible && !still.matches;
      el.toggleAttribute("data-moving", go);
      if (go) {
        before = performance.now();
        frame = requestAnimationFrame(drive);
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    io.observe(el);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className="hero-stage" ref={root} data-hero="stage" aria-hidden="true">
      <svg className="stage-map" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
        <path d={NIGERIA_DOTS} className="stage-dots" />
      </svg>
      {/* Above the pale words, so the deliveries stay visible */}
      <svg className="stage-map stage-deliveries" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
        {hops.map((h) => (
          <g key={h.path} style={{ "--delay": `${h.delay}s` } as CSSProperties}>
            <path d={h.path} className="stage-hop" />
            <circle cx={h.to.x} cy={h.to.y} r="26" className="stage-pulse" />
            <circle cx={h.to.x} cy={h.to.y} r="7" />
            <rect x="-9" y="-9" width="18" height="18" rx="3" className="stage-parcel" style={{ offsetPath: `path("${h.path}")` }} />
          </g>
        ))}
        <circle cx={hub.x} cy={hub.y} r="10" />
      </svg>

      {[-2, -1, 1, 2, 0].map((row) => (
        <span
          key={row}
          data-hero="word"
          data-word={WORD}
          className={row ? "stage-echo" : "stage-word"}
          data-extra={Math.abs(row) > 1 || undefined}
          style={{ "--row": row } as CSSProperties}
        >
          {WORD}
        </span>
      ))}

      {layouts.map((layout) =>
        routes[layout].map((r) => (
          <svg
            key={layout + r.from.name}
            className={`stage-road only-${layout}`}
            data-behind={r.behind}
            viewBox={`0 0 ${stage[layout].width} ${stage[layout].height}`}
          >
            <path d={roadPath(r)} />
          </svg>
        )),
      )}
      {layouts.map((layout) => (
        <svg key={layout} className={`stage-stops only-${layout}`} viewBox={`0 0 ${stage[layout].width} ${stage[layout].height}`}>
          {routes[layout].flatMap((r) =>
            [r.from, r.to].map((s) => (
              <g key={s.name} transform={`translate(${s.at})`}>
                <circle r="13" />
                <circle r="5" />
                <text y="30">{s.name}</text>
              </g>
            )),
          )}
        </svg>
      ))}

      {vehicles.map((v, i) => (
        <i
          key={i}
          className={`vehicle vehicle-${v.name}`}
          data-behind={routes.wide[v.route].behind}
          style={parked(v)}
        />
      ))}
    </div>
  );
}
