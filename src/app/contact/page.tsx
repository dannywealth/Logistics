import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { site, telLink, whatsappLink } from "@/content/site";
import { PlayText } from "@/components/PlayText";

export const metadata: Metadata = {
  title: "Contact",
  description: "Request a business delivery quote or talk to our team by phone, email or WhatsApp.",
};

export default function ContactPage() {
  const { contact } = site;
  return (
    <section className="section page booking">
      <div className="wrap split">
        <div>
          <h1>
            <PlayText text="Talk to our team" />
          </h1>
          <p className="lead">
            Tell us what your business needs to move and we will prepare a quote. For a single package, the booking form
            is quicker.
          </p>
          <div className="btn-row">
            <a
              className="btn btn-outline"
              href={whatsappLink("Hello, I would like to talk to your team.")}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          </div>
          <dl className="contact-list">
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telLink}>{contact.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </dd>
            </div>
            <div>
              <dt>Office</dt>
              <dd>{contact.address}</dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{contact.hours}</dd>
            </div>
          </dl>
        </div>
        <EnquiryForm />
      </div>
    </section>
  );
}
