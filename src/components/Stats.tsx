"use client";

import { stats, statsAreSamples } from "@/content/site";
import { useInView } from "./useInView";

const DIGITS = "0123456789".split("");

function Reel({ end, delay }: { end: string; delay: number }) {
  // Rolls through 0-9, then lands on the final character.
  const strip = [...DIGITS, end];
  return (
    <span className="reel">
      <span className="reel-strip" style={{ transitionDelay: `${delay}ms` }}>
        {strip.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </span>
    </span>
  );
}

export function Stats() {
  const [ref, inView] = useInView<HTMLDListElement>();
  return (
    <div className="stats">
      <dl ref={ref} data-run={inView}>
        {stats.map(({ value, suffix, label }) => {
          const text = value === null ? "X" : value.toLocaleString("en-NG");
          const shown = value === null ? `[X]${suffix}` : text + suffix;
          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span className="visually-hidden">{shown}</span>
                <span aria-hidden="true" className="stat-value">
                  {value === null && "["}
                  {[...text].map((c, i) =>
                    /[\dX]/.test(c) ? <Reel key={i} end={c} delay={i * 90} /> : <span key={i}>{c}</span>,
                  )}
                  {value === null && "]"}
                  {suffix}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      {statsAreSamples && <p>Sample figures, shown until verified numbers are added.</p>}
    </div>
  );
}
