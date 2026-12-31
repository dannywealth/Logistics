import Image from "next/image";
import { testimonials } from "@/content/home";

export function Testimonials() {
  const placeholders = testimonials.some((t) => t.placeholder);
  return (
    <section className="section testimonials" id="testimonials">
      <div className="wrap">
        <div className="section-head">
          <h2 data-reveal>
            <span>Trusted to deliver.</span>
          </h2>
          {placeholders && <p>These are placeholders. Genuine customer reviews will appear here.</p>}
        </div>
        <ul>
          {testimonials.map((t, i) => (
            <li key={i} data-placeholder={t.placeholder}>
              <span className="tag">
                {t.category}
                {t.placeholder && " (placeholder)"}
              </span>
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
