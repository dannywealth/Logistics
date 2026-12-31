import Link from "next/link";
import { TrackForm } from "./TrackForm";
import { Traffic } from "./Traffic";
import { PlayText } from "./PlayText";

export function Hero() {
  return (
    <section className="hero">
      <div className="dot-strip" aria-hidden="true">
        <i />
      </div>
      <div className="wrap hero-copy">
        <p className="eyebrow">Reliable logistics. Nationwide reach. Real-time visibility.</p>
        <h1>
          <PlayText text="Delivering more than packages. *Delivering trust.*" />
        </h1>
        <p className="hero-text">
          From local deliveries to nationwide logistics, we move your packages, products and business forward with
          speed, care and reliability.
        </p>
        <div className="btn-row">
          <Link href="#book" className="btn btn-primary">
            Book a delivery
          </Link>
          <Link href="#track" className="btn btn-outline">
            Track your shipment
          </Link>
        </div>
        <TrackForm />
      </div>
      <div className="panorama" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/skyline.svg" alt="" width={1600} height={560} fetchPriority="high" />
        <Traffic />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/skyline-front.svg" alt="" width={1600} height={560} />
      </div>
    </section>
  );
}
