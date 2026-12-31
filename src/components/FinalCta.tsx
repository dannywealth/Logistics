"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { LogoMark } from "./Logo";
import { Barcode } from "./ShippingLabel";
import { useInView } from "./useInView";
import { PlayText } from "./PlayText";

/**
 * A pyramid of cartons builds up over the text, then topples to uncover the buttons.
 * x, row: place in the pyramid, in box widths. to: where it lands [across, down, turn in degrees].
 * wait: when it starts to fall, in seconds after the pyramid is complete.
 */
type Carton = { x: number; row: number; code?: string; yaw?: number; to: [number, number, number]; wait: number };
const cartons: Carton[] = [
  { x: -1.5, row: 0, to: [-1.75, 0.42, -24], wait: 0.95 },
  { x: -0.5, row: 0, code: "KAN", to: [-2.6, 2, -120], wait: 0.8 },
  { x: 0.5, row: 0, code: "LOS", to: [0, 0, 0], wait: 0 },
  { x: 1.5, row: 0, to: [0, 0, 0], wait: 0 },
  { x: -1, row: 1, to: [-2.8, 3.2, -170], wait: 0.6 },
  { x: 0, row: 1, code: "ABV", to: [-1.2, 3.2, -100], wait: 0.7 },
  { x: 1, row: 1, to: [3, 3.2, 150], wait: 0.45 },
  { x: -0.5, row: 2, code: "PHC", to: [-3.4, 4.2, -210], wait: 0.35 },
  { x: 0.5, row: 2, to: [3.2, 4.2, 190], wait: 0.2 },
  { x: 0, row: 3, code: "ENU", yaw: 24, to: [2.6, 5.4, 230], wait: 0 },
];

function Box({ x, row, code, yaw = 0, to, wait }: Carton) {
  const style = {
    "--x": x,
    "--row": row,
    "--yaw": `${yaw}deg`,
    "--tx": to[0],
    "--ty": to[1],
    "--turn": `${to[2]}deg`,
    "--wait": `${wait}s`,
    zIndex: row + 1,
  } as CSSProperties;
  return (
    <div className="box" style={style}>
      <div className="box-across">
        <div className="box-down">
          <div className="box-cube">
            <span className="box-face box-front">
              {code ? (
                <>
                  <span className="box-label">
                    <Barcode text={code} />
                    <b>{code}</b>
                  </span>
                  <svg className="box-marks" viewBox="0 0 40 24">
                    <path d="M8 22V5M3 10l5-6 5 6M24 22V5M19 10l5-6 5 6M1 23h30" />
                  </svg>
                </>
              ) : (
                <span className="box-print">
                  <LogoMark size={100} />
                </span>
              )}
            </span>
            <span className="box-face box-back" />
            <span className="box-face box-left" />
            <span className="box-face box-right" />
            <span className="box-face box-top" />
            <span className="box-face box-bottom" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function FinalCta() {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.45 });
  return (
    <section className="final-cta" ref={ref} data-run={inView}>
      <div className="wrap final-copy">
        <h2>
          <PlayText text="Ready to move something *important?*" />
        </h2>
        <p className="lead">Let us handle the logistics while you focus on what matters most.</p>
        <div className="btn-row">
          <Link href="/#book" className="btn btn-primary btn-large">
            Book a delivery
          </Link>
          <Link href="/contact" className="btn btn-outline btn-large">
            Talk to our team
          </Link>
        </div>
      </div>
      <div className="boxes" aria-hidden="true">
        {cartons.map((c) => (
          <Box key={`${c.x}-${c.row}`} {...c} />
        ))}
      </div>
    </section>
  );
}
