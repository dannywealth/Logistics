"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { findCity, servedCities } from "@/content/coverage";
import { MAP_HEIGHT, MAP_WIDTH, NIGERIA_DOTS, project } from "@/content/nigeria-dots";
import { whatsappLink } from "@/content/site";
import { useInView } from "./useInView";

const hub = servedCities[0];
const labelLeft = new Set(["Benin City", "Kaduna", "Warri", "Ibadan"]);

export function Coverage() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.2 });
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState<{ text: string; city?: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!inView || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a % (servedCities.length - 1)) + 1), 2600);
    return () => clearInterval(id);
  }, [inView, paused]);

  const choose = (i: number) => {
    setActive(i);
    setPaused(true);
  };

  function check(e: FormEvent) {
    e.preventDefault();
    const text = query.trim();
    if (!text) return setError("Enter a city");
    const match = findCity(text);
    const index = servedCities.findIndex((c) => c === match);
    if (index >= 0) choose(index);
    setChecked({ text, city: index >= 0 ? servedCities[index].name : undefined });
  }

  const from = project(hub.lat, hub.lon);
  const target = servedCities[active];
  const to = project(target.lat, target.lon);
  const lift = Math.hypot(to.x - from.x, to.y - from.y) * 0.28;
  const arc = `M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 - lift} ${to.x} ${to.y}`;

  return (
    <section className="section coverage" id="coverage">
      <div className="wrap">
        <div className="coverage-photo">
          <Image src="/images/lagos.webp" alt="Aerial view of Victoria Island and the lagoon in Lagos" fill sizes="(max-width: 1400px) 100vw, 1360px" />
          <h2 data-reveal>
            <span>FROM LAGOS TO EVERY CORNER OF NIGERIA.</span>
          </h2>
        </div>
        <div className="coverage-panel" ref={ref}>
          <svg className="map" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={`Map of Nigeria showing ${servedCities.map((c) => c.name).join(", ")}`}>
            <path d={NIGERIA_DOTS} className="map-dots" />
            {target !== hub && <path key={target.code} d={arc} className="map-arc" pathLength={1} />}
            {servedCities.map((c, i) => {
              const p = project(c.lat, c.lon);
              const left = labelLeft.has(c.name);
              return (
                <g key={c.code} className="map-city" data-active={i === active} data-hub={c === hub} onPointerEnter={() => choose(i)}>
                  <circle cx={p.x} cy={p.y} r="22" className="map-halo" />
                  <circle cx={p.x} cy={p.y} r="6" />
                  <text
                    x={c === hub ? p.x : p.x + (left ? -14 : 14)}
                    y={c === hub ? p.y + 32 : p.y + 6}
                    textAnchor={c === hub ? "middle" : left ? "end" : "start"}
                  >
                    {c.name}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="coverage-side">
            <ul className="city-list" aria-label="Cities on our network">
              {servedCities.map((c, i) => (
                <li key={c.code}>
                  <button type="button" aria-pressed={i === active} onClick={() => choose(i)}>
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
            <form onSubmit={check} noValidate>
              <label htmlFor="coverage-city">Where are we delivering to?</label>
              <input
                id="coverage-city"
                list="coverage-cities"
                value={query}
                autoComplete="off"
                placeholder="Enter a city"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "coverage-error" : undefined}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setError("");
                  setChecked(null);
                }}
              />
              <datalist id="coverage-cities">
                {servedCities.map((c) => (
                  <option key={c.code} value={c.name} />
                ))}
              </datalist>
              {error && (
                <p className="field-error" id="coverage-error" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-primary">CHECK DELIVERY AVAILABILITY</button>
              <p role="status" className="coverage-answer">
                {checked?.city && (
                  <>
                    <strong>{checked.city} is on our network.</strong> We will confirm your exact address with your quote.{" "}
                    <Link href="/#book">Book a delivery</Link>
                  </>
                )}
                {checked && !checked.city && (
                  <>
                    <strong>{checked.text} is not on our list yet.</strong> Ask our team before you book.{" "}
                    <a href={whatsappLink(`Hello, do you deliver to ${checked.text}?`)} target="_blank" rel="noreferrer">
                      Ask on WhatsApp
                    </a>
                  </>
                )}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
