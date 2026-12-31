"use client";

import { MapPin } from "lucide-react";
import { steps } from "@/content/home";
import { LogoMark } from "./Logo";
import { Barcode } from "./ShippingLabel";
import { useInView } from "./useInView";

const scenes = [
  <div className="scene scene-form" key="book">
    <i />
    <i />
    <b>Book</b>
  </div>,
  <div className="scene scene-scan" key="pickup">
    <div className="scene-box">
      <LogoMark size={20} />
      <Barcode text="pickup" />
    </div>
    <i />
  </div>,
  <div className="scene scene-route" key="track">
    <svg viewBox="0 0 220 110">
      <path d="M22 88C70 88 60 30 110 34s46 50 88-12" className="route-base" />
      <path d="M22 88C70 88 60 30 110 34s46 50 88-12" className="route-live" pathLength={1} />
      <circle cx="22" cy="88" r="7" />
    </svg>
    <MapPin />
  </div>,
  <div className="scene scene-sign" key="delivered">
    <svg viewBox="0 0 220 110">
      <path
        d="M34 74c14-40 30-52 30-34S40 84 58 78s26-36 32-30-12 30 0 28 18-26 26-22-6 24 6 20 16-30 30-26-10 28 34 14"
        pathLength={1}
      />
      <line x1="28" x2="192" y1="92" y2="92" />
    </svg>
  </div>,
];

export function HowItWorks() {
  const [ref, inView] = useInView<HTMLOListElement>({ threshold: 0.3 });
  return (
    <section className="section how" id="how-it-works">
      <div className="wrap">
        <h2 data-reveal>
          <span>Delivery made simple.</span>
        </h2>
        <ol className="steps" ref={ref} data-run={inView}>
          {steps.map((s, i) => (
            <li key={s.title} style={{ "--i": i } as React.CSSProperties}>
              <span className="step-node">{i + 1}</span>
              <div aria-hidden="true">{scenes[i]}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
