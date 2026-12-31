import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/content/services";
import { PlayText } from "./PlayText";

export function Services() {
  return (
    <section className="section" id="services">
      <div className="wrap">
        <div className="section-head">
          <h2 data-reveal>
            <PlayText text="Logistics solutions built around you." />
          </h2>
          <p>
            Whether it’s a single package or an entire business operation, we have the logistics solutions to move it.
          </p>
        </div>
        <ul className="service-grid">
          {services.map((s) => (
            <li key={s.slug} className="service-card" data-reveal="card">
              <div className="service-art">
                <Image src={s.print} alt={s.alt} fill unoptimized style={{ objectPosition: s.focus }} />
                <Image src={s.image} alt="" fill sizes="50vw" className="service-photo" style={{ objectPosition: s.focus }} />
              </div>
              <div className="service-body">
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <Link href={`/services/${s.slug}`} aria-label={`Learn more about ${s.title}`}>
                  Learn More <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
