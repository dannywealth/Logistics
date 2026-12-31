import Link from "next/link";
import { services } from "@/content/services";
import { nav, site, telLink, whatsappLink } from "@/content/site";
import { Logo } from "./Logo";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const { contact } = site;
  return (
    <footer className="footer">
      <div className="dot-strip" aria-hidden="true">
        <i />
      </div>
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-about">
            <Logo />
            <p>{site.description}</p>
            <ul className="social" aria-label="Social media">
              {site.social.map((s) => (
                <li key={s.label}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.label}
                    </a>
                  ) : (
                    <span title="Add this profile link in src/content/site.ts">{s.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer">
            <h2>Quick navigation</h2>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Services">
            <h2>Our services</h2>
            <ul>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2>Customer support</h2>
            <ul>
              <li>
                <Link href="/#faq">Frequently asked questions</Link>
              </li>
              <li>
                <a href={whatsappLink("Hello, I need help with a delivery.")} target="_blank" rel="noreferrer">
                  WhatsApp support
                </a>
              </li>
              <li>
                <a href={telLink}>{contact.phone}</a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>{contact.address}</li>
              <li>{contact.hours}</li>
            </ul>
          </div>
        </div>
        <Wordmark />
        <div className="footer-legal">
          <span>© {new Date().getFullYear()} {site.fullName}</span>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms and conditions</Link>
        </div>
      </div>
    </footer>
  );
}
