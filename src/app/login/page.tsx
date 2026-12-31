import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { site } from "@/content/site";
import { PlayText } from "@/components/PlayText";

export const metadata: Metadata = { title: "Login", robots: { index: false } };

export default function LoginPage() {
  if (site.portalUrl) redirect(site.portalUrl);
  return (
    <section className="section page">
      <div className="wrap">
        <h1>
          <PlayText text="Customer login is not open yet" />
        </h1>
        <p className="lead">You do not need an account to book a delivery or track a shipment.</p>
        <div className="btn-row" style={{ marginTop: 32 }}>
          <Link href="/#book" className="btn btn-primary">
            Book a delivery
          </Link>
          <Link href="/track" className="btn btn-outline">
            Track your shipment
          </Link>
        </div>
      </div>
    </section>
  );
}
