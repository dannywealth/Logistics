import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RevealOnScroll } from "@/components/Effects";
import { StickyButtons } from "@/components/StickyButtons";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { site, whatsappLink } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.fullName} | Delivery and logistics across Nigeria`, template: `%s | ${site.fullName}` },
  description: site.description,
  openGraph: { siteName: site.fullName, locale: "en_NG", type: "website", images: ["/images/same-day.webp"] },
};

export const viewport: Viewport = { themeColor: "#f7f6f1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <a
          className="whatsapp-fab"
          href={whatsappLink("Hello, I would like to ask about a delivery.")}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with us on WhatsApp"
        >
          <WhatsAppIcon size={28} />
        </a>
        <RevealOnScroll />
        <StickyButtons />
      </body>
    </html>
  );
}
