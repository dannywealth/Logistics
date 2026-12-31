"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { faqs } from "@/content/home";
import { PlayText } from "./PlayText";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section" id="faq">
      <div className="wrap faq-grid">
        <div>
          <h2 data-reveal>
            <PlayText text="Frequently asked questions" />
          </h2>
          <p className="lead">
            Can’t find your answer? <Link href="/contact">Talk to our team</Link>
          </p>
        </div>
        <div className="accordion">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} data-open={isOpen}>
                <h3>
                  <button type="button" id={`faq-q${i}`} aria-expanded={isOpen} aria-controls={`faq-a${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                    {f.q}
                    <Plus aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} className="accordion-panel" inert={!isOpen}>
                  <p>{f.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
