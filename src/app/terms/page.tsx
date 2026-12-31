import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Terms and conditions" };

const sections = [
  ["Bookings and quotes", "[Explain when a quote becomes a confirmed booking and how payment works.]"],
  ["Items we do not carry", "[List prohibited and restricted items.]"],
  ["Delivery, delays and claims", "[Explain delivery attempts, delays, loss or damage, liability limits and how to claim.]"],
  ["Governing law", "[State the governing law and how disputes are handled.]"],
];

export default function Page() {
  return (
    <section className="section page">
      <div className="wrap">
        <h1>Terms and conditions</h1>
        <div className="prose">
          <p className="notice">
            <strong>Placeholder.</strong> {site.fullName} must replace this outline with text approved by its legal adviser
            before launch.
          </p>
          {sections.map(([title, text]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
