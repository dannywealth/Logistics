import Image from "next/image";
import { benefits } from "@/content/home";
import { Stats } from "./Stats";
import { PlayText } from "./PlayText";

export function Why() {
  return (
    <section className="section why" id="about">
      <div className="wrap why-grid">
        <div className="why-photo" data-reveal="photo">
          <Image
            src="/images/warehouse-worker.webp"
            alt="Warehouse worker in an orange vest carrying a carton in front of stacked goods"
            fill
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </div>
        <div className="why-block">
          <h2 data-reveal>
            <PlayText text="Why businesses trust us to move what matters." />
          </h2>
          <ul>
            {benefits.map((b) => (
              <li key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <Stats />
      </div>
    </section>
  );
}
