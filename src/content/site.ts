/**
 * Everything the business needs to edit lives in this folder.
 * Values in [square brackets] are placeholders and show as such on the site.
 */
export const site = {
  // Working name. Change it here and the logo, footer wordmark, titles and copy follow.
  name: "Sendam",
  fullName: "Sendam Logistics",
  url: "https://example.com",
  description:
    "Logistics, courier, transportation and delivery services across Nigeria for individuals, online stores and businesses.",

  contact: {
    phone: "+234 800 000 0000",
    email: "hello@example.com",
    address: "[Street address], Lagos, Nigeria",
    hours: "[Opening hours]",
    // International format, digits only.
    whatsapp: "2348000000000",
  },

  // Set to the customer portal address to send "Login" straight there.
  portalUrl: "",

  // Add the profile address to turn each one into a working link.
  social: [
    { label: "Instagram", url: "" },
    { label: "Facebook", url: "" },
    { label: "X", url: "" },
    { label: "LinkedIn", url: "" },
  ],
};

/** Set `value` to a real, verified number (e.g. 12000). `null` shows [X]. */
export const stats: { value: number | null; suffix: string; label: string }[] = [
  { value: null, suffix: "+", label: "Deliveries Completed" },
  { value: null, suffix: "+", label: "Business Customers" },
  { value: null, suffix: "+", label: "Cities Covered" },
  { value: null, suffix: "%", label: "Delivery Success Rate" },
];

export const nav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Our Services", href: "/#services" },
  { label: "Industries", href: "/#industries" },
  { label: "Track Shipment", href: "/track" },
  { label: "Contact", href: "/contact" },
];

export const whatsappLink = (message: string) =>
  `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;

export const telLink = `tel:${site.contact.phone.replace(/\s/g, "")}`;
