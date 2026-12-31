"use client";

import Link from "next/link";
import { useInView } from "./useInView";

// Isometric cartons: [column, row, turns], listed back to front in falling order.
const boxes: [number, number, number][] = [
  [0, 0, -14],
  [2, 0, 9],
  [4, 0, -7],
  [1, 1, 12],
  [3, 1, -10],
  [2, 2, 16],
];

function Carton() {
  return (
    <>
      <path d="M0 0 80 -40 160 0 80 40z" fill="#FF8A50" />
      <path d="M0 0 80 40V130L0 90z" fill="#FF6B24" />
      <path d="M160 0 80 40V130L160 90z" fill="#D9500F" />
      <path d="M34 -17 114 23V41L126 35V17L46 -23z" fill="#FFC9AE" />
      <path d="M12 38 52 58V92L12 72z" fill="#fff" />
      <path d="M17 47 47 62M17 54 47 69M17 61 36 70.5" stroke="#101D35" strokeWidth="2.5" fill="none" />
    </>
  );
}

export function FinalCta() {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.4 });
  return (
    <section className="final-cta" ref={ref} data-run={inView}>
      <div className="wrap">
        <div className="final-copy">
          <h2 data-reveal>
            <span>READY TO MOVE SOMETHING IMPORTANT?</span>
          </h2>
          <p className="lead">Let us handle the logistics while you focus on what matters most.</p>
          <div className="btn-row">
            <Link href="/#book" className="btn btn-primary btn-large">
              BOOK A DELIVERY
            </Link>
            <Link href="/contact" className="btn btn-ghost btn-large">
              TALK TO OUR TEAM
            </Link>
          </div>
        </div>
        <svg className="cartons" viewBox="-10 -60 500 420" aria-hidden="true">
          {boxes.map(([c, r, turn], i) => (
            <g key={i} transform={`translate(${c * 80} ${220 - r * 92})`}>
              <g className="carton" style={{ "--i": i, "--turn": `${turn}deg` } as React.CSSProperties}>
                <Carton />
              </g>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
