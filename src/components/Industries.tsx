"use client";

import Image from "next/image";
import { useState } from "react";
import { industries } from "@/content/home";
import { PlayText } from "./PlayText";

/** Desktop: list rows swap one large photo. Mobile: each row carries its own photo. */
export function Industries() {
  const [active, setActive] = useState(0);
  return (
    <section className="section" id="industries">
      <div className="wrap">
        <h2 data-reveal>
          <PlayText text="Powering movement across industries." />
        </h2>
        <div className="industries">
          <div className="industry-stage" aria-hidden="true">
            {industries.map((ind, i) => (
              <Image key={ind.title} src={ind.image} alt="" fill sizes="(max-width: 900px) 1px, 55vw" data-active={i === active} />
            ))}
          </div>
          <ul>
            {industries.map((ind, i) => (
              <li key={ind.title} data-active={i === active} onPointerEnter={() => setActive(i)}>
                <div className="industry-photo">
                  <Image src={ind.image} alt={ind.alt} fill sizes="(max-width: 900px) 100vw, 1px" />
                </div>
                <h3>
                  <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} onFocus={() => setActive(i)}>
                    {ind.title}
                  </button>
                </h3>
                <p>{ind.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
