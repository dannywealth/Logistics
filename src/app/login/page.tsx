import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Login", robots: { index: false } };

export default function LoginPage() {
  if (site.portalUrl) redirect(site.portalUrl);
  return (
    <section className="section page">
      <div className="wrap">
        <h1>Customer login is not open yet</h1>
        <p className="lead">You do not need an account to book a delivery or track a shipment.</p>
        <div className="btn-row" style={{ marginTop: 32 }}>
          <Link href="/#book" className="btn btn-primary">
            BOOK A DELIVERY
          </Link>
          <Link href="/track" className="btn btn-outline">
            TRACK YOUR SHIPMENT
          </Link>
        </div>
      </div>
    </section>
  );
}
