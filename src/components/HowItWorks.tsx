"use client";

import { Building2, House, Store } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { steps } from "@/content/home";
import { LogoMark } from "./Logo";
import { PlayText } from "./PlayText";
import { Barcode } from "./ShippingLabel";
import { useInView } from "./useInView";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** A waybill gets signed. */
const book = (
  <div className="art art-book">
    <p className="art-codes">{"LOS ABV PHC IBA BNI ENU KAN KAD QOW QRW ".repeat(4)}</p>
    <div className="art-card slip">
      <div className="slip-head">
        <LogoMark size={18} />
        <Barcode text="book" />
      </div>
      <i />
      <i />
      <svg viewBox="0 0 150 50">
        <path d="M6 34C16 10 28 4 27 18S14 44 26 38 42 12 47 16s-9 22 0 20 13-18 19-15-5 17 4 14 12-21 22-18-7 20 25 9" pathLength={1} />
      </svg>
    </div>
    <svg className="pen" viewBox="0 0 120 120">
      <path d="M4 116l9-27 18 18z" fill="#f6d9b4" />
      <path d="M4 116l4-12 8 8z" fill="var(--navy)" />
      <path d="M13 89L88 14l18 18-75 75z" fill="var(--blue)" />
      <path d="M13 89L88 14l6 6-75 75z" fill="#6d7bea" />
      <path d="M80 22l8-8 18 18-8 8z" fill="var(--white)" />
      <path d="M88 14l5-5c5-5 11-3 15 1s6 11 3 17l-5 5z" fill="var(--orange)" />
    </svg>
    <span className="seal">
      <svg viewBox="0 0 24 24">
        <path d="M6 12.5l4 4 8-9" pathLength={1} />
      </svg>
    </span>
  </div>
);

/** Parcels stack up by delivery speed, and the courier takes one stack at a time. */
const heights = [3, 2, 4, 3];
const pickup = (
  <div className="art art-pickup">
    <ul className="art-card pills">
      <li>Same-day</li>
      <li>Next-day</li>
      <li>Standard</li>
    </ul>
    <div className="art-card shelf">
      {heights.map((h, s) => (
        <div className="stack" key={s} style={vars({ "--s": s })} data-last={s === heights.length - 1 || undefined}>
          {Array.from({ length: h }, (_, b) => (
            <i key={b} style={vars({ "--b": h - 1 - b })} />
          ))}
        </div>
      ))}
    </div>
  </div>
);

/** A dial sweeps through the stages. */
const stages = ["Picked up", "In transit", "Out for delivery"];
const track = (
  <div className="art art-track">
    <div className="art-card window">
      <svg viewBox="0 0 320 110" preserveAspectRatio="none">
        <path d="M0 80C60 80 60 30 120 34S190 92 320 40" />
      </svg>
    </div>
    <svg className="dial" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="96" className="dial-rim" />
      <circle cx="100" cy="100" r="80" className="dial-face" />
      <path d="M43 157A80 80 0 1 1 157 157" className="dial-track" />
      <path d="M43 157A80 80 0 1 1 157 157" className="dial-arc" pathLength={1} />
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} d="M100 38v9" transform={`rotate(${-135 + i * 15} 100 100)`} className="dial-tick" />
      ))}
      <g className="needle">
        <path d="M94 100l6-54 6 54z" />
        <circle cx="100" cy="100" r="13" />
        <circle cx="100" cy="100" r="5" className="needle-pin" />
      </g>
    </svg>
    <p className="art-card stage">
      {stages.map((s, i) => (
        <span key={s} style={vars({ "--i": i })} data-last={i === stages.length - 1 || undefined}>
          {s}
        </span>
      ))}
    </p>
  </div>
);

/** A carton opens and the places we deliver to pop out. */
const delivered = (
  <div className="art art-done">
    <p className="art-card arrived">
      <svg viewBox="0 0 24 24">
        <path d="M6 12.5l4 4 8-9" pathLength={1} />
      </svg>
      Delivered
    </p>
    <div className="chips">
      {[House, Store, Building2].map((Icon, i) => (
        <span className="art-card" key={i} style={vars({ "--i": i })}>
          <Icon />
        </span>
      ))}
    </div>
    <svg className="parcel" viewBox="0 0 260 110">
      <path d="M40 24h180v12H40z" fill="#8f4a1f" />
      <path d="M40 24L8 4h74l38 20z" className="flap flap-left" />
      <path d="M220 24l32-20h-74l-38 20z" className="flap flap-right" />
      <path d="M40 26h180v84H40z" fill="#e58b4e" />
      <path d="M116 26h28v84h-28z" fill="#f6d9b4" />
      <path d="M40 26h180v5H40z" fill="#c96f35" />
    </svg>
  </div>
);

const scenes: ReactNode[] = [book, pickup, track, delivered];

function Tile({ step, scene, number }: { step: (typeof steps)[number]; scene: ReactNode; number: number }) {
  const [ref, inView] = useInView<HTMLLIElement>({ threshold: 0.4 });
  const [plays, setPlays] = useState(0);
  return (
    <li
      className="tile"
      ref={ref}
      data-run={inView}
      // A new key restarts the scene from the beginning.
      onPointerEnter={(e) => e.pointerType === "mouse" && inView && setPlays((n) => n + 1)}
    >
      <span className="tile-number">{number}</span>
      <div className="tile-art" aria-hidden="true" key={plays}>
        {scene}
      </div>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
    </li>
  );
}

export function HowItWorks() {
  return (
    <section className="section how" id="how-it-works">
      <div className="wrap">
        <h2 data-reveal>
          <PlayText text="Delivery made simple." />
        </h2>
        <ol className="bento">
          {steps.map((s, i) => (
            <Tile key={s.title} step={s} scene={scenes[i]} number={i + 1} />
          ))}
        </ol>
      </div>
    </section>
  );
}
