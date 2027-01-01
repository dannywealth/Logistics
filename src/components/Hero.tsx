import Link from "next/link";
import { HeroScroll } from "./HeroScroll";
import { HeroStage } from "./HeroStage";
import { PlayText } from "./PlayText";
import { TrackForm } from "./TrackForm";

export function Hero() {
  return (
    <HeroScroll>
      <HeroStage />
      <div className="wrap hero-copy" data-hero="copy">
        <p className="eyebrow">Reliable logistics. Nationwide reach. Real-time visibility.</p>
        <h1>
          <PlayText text="Delivering more than packages. *Delivering trust.*" />
        </h1>
        <p className="hero-text">
          From local deliveries to nationwide logistics, we move your packages, products and business forward with
          speed, care and reliability.
        </p>
        <div className="hero-actions">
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
      </div>
      <div className="hill" data-hero="hill" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="only-light" src="/art/hill.svg" alt="" width={1600} height={680} loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="only-dark" src="/art/hill-dark.svg" alt="" width={1600} height={680} loading="lazy" />
      </div>
    </HeroScroll>
  );
}
