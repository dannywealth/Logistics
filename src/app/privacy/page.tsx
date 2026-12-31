import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy policy" };

const sections = [
  ["Information we collect", "[List the details collected by the booking, quote and tracking forms: name, phone number, email, pickup and delivery locations, package details.]"],
  ["How we use it", "[Explain how the details are used to quote, deliver and support shipments, and who they are shared with.]"],
  ["Your rights", "[Explain how customers can access, correct or delete their data under the Nigeria Data Protection Act.]"],
  ["Contact", "[Name the person or address for privacy questions.]"],
];

export default function Page() {
  return (
    <section className="section page">
      <div className="wrap">
        <h1>Privacy policy</h1>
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
