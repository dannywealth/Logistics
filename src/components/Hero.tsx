import Image from "next/image";
import Link from "next/link";
import { TrackForm } from "./TrackForm";

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-stage" aria-hidden="true">
        <Image src="/images/hero-street.webp" alt="" fill priority sizes="140vw" className="hero-street" />
        <div className="hero-rider">
          <Image src="/images/hero-rider.webp" alt="" width={960} height={790} priority sizes="(max-width: 700px) 90vw, 50vw" />
        </div>
      </div>
      <div className="wrap hero-content">
        <h1>
          <span className="line">
            <span>DELIVERING MORE</span>
          </span>{" "}
          <span className="line">
            <span>THAN PACKAGES.</span>
          </span>{" "}
          <span className="line">
            <span>DELIVERING TRUST.</span>
          </span>
        </h1>
        <p className="hero-text">
          From local deliveries to nationwide logistics, we move your packages, products and business forward with
          speed, care and reliability.
        </p>
        <div className="btn-row">
          <Link href="#book" className="btn btn-primary">
            BOOK A DELIVERY
          </Link>
          <Link href="#track" className="btn btn-ghost">
            TRACK YOUR SHIPMENT
          </Link>
        </div>
      </div>
      <div className="wrap hero-track">
        <TrackForm />
        <p className="hero-trust">Reliable logistics. Nationwide reach. Real-time visibility.</p>
      </div>
    </section>
  );
}
