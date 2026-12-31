import Image from "next/image";
import { testimonials } from "@/content/home";
import { PlayText } from "./PlayText";

export function Testimonials() {
  const placeholders = testimonials.some((t) => t.placeholder);
  return (
    <section className="section testimonials" id="testimonials">
      <div className="wrap">
        <div className="section-head">
          <h2 data-reveal>
            <PlayText text="Trusted to deliver." />
          </h2>
          {placeholders && <p>Sample reviews, shown until genuine customer reviews are added.</p>}
        </div>
        <ul>
          {testimonials.map((t, i) => (
            <li key={i}>
              <span className="tag">{t.category}</span>
              <blockquote>{t.review}</blockquote>
              <div className="person">
                {t.photo ? <Image src={t.photo} alt="" width={48} height={48} /> : <span aria-hidden="true">{t.initials}</span>}
                <div>
                  <strong>{t.name}</strong>
                  {t.business && <span>{t.business}</span>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
