export const benefits = [
  { title: "Nationwide Delivery Network", text: "One partner for local drops and deliveries between major cities." },
  { title: "Fast and Reliable Delivery", text: "Same-day, next-day and standard options to match how urgent it is." },
  { title: "Transparent Pricing", text: "You see a quote for your route and weight before you commit." },
  { title: "Shipment Tracking", text: "A tracking number for every shipment, from pickup to doorstep." },
  { title: "Professional Delivery Personnel", text: "Your package is handled by people who treat it as their own." },
  { title: "Dedicated Customer Support", text: "Reach our team by phone, email or WhatsApp." },
];

export const steps = [
  { title: "BOOK YOUR DELIVERY", text: "Submit your delivery request online." },
  { title: "WE PICK IT UP", text: "Our delivery team collects your package from the pickup location." },
  { title: "TRACK YOUR PACKAGE", text: "Monitor your shipment as it moves through the delivery process." },
  { title: "DELIVERED WITH CARE", text: "Your package arrives safely at its destination." },
];

export const industries = [
  {
    title: "E-commerce and Retail",
    text: "Order pickup, packaging and doorstep delivery for online and walk-in stores.",
    image: "/images/retail.webp",
    alt: "Shopper with a trolley in a Lagos supermarket aisle",
  },
  {
    title: "Fashion and Lifestyle",
    text: "Careful handling for clothing, accessories and seasonal collections.",
    image: "/images/fashion.webp",
    alt: "Smiling tailor working at a sewing machine",
  },
  {
    title: "Healthcare and Pharmaceuticals",
    text: "Dependable movement of supplies for clinics, pharmacies and distributors.",
    image: "/images/healthcare.webp",
    alt: "Blood pressure check in a Lagos clinic",
  },
  {
    title: "Food and Beverage",
    text: "Timely distribution from producers to shops, kitchens and customers.",
    image: "/images/food.webp",
    alt: "Fresh produce arranged on market shelves",
  },
  {
    title: "Manufacturing",
    text: "Haulage for raw materials going in and finished goods going out.",
    image: "/images/manufacturing.webp",
    alt: "Welder at work with sparks flying",
  },
  {
    title: "Corporate and Enterprise",
    text: "Scheduled dispatch for documents, equipment and branch operations.",
    image: "/images/office.webp",
    alt: "Bright modern office with people meeting",
  },
];

/**
 * PLACEHOLDERS. Replace with genuine customer reviews, then set `placeholder: false`.
 * Add `photo: "/images/..."` to show a customer photo instead of initials.
 */
export type Testimonial = {
  name: string;
  business?: string;
  initials: string;
  photo?: string;
  review: string;
  category: string;
  placeholder: boolean;
};

export const testimonials: Testimonial[] = [
  {
    name: "[Customer name]",
    business: "[Online store name]",
    initials: "CN",
    review: "[A review from an online store about fulfilment or repeat deliveries goes here.]",
    category: "E-commerce",
    placeholder: true,
  },
  {
    name: "[Customer name]",
    initials: "CN",
    review: "[A review from an individual sender about booking and receiving a package goes here.]",
    category: "Individual",
    placeholder: true,
  },
  {
    name: "[Customer name]",
    business: "[Organisation name]",
    initials: "CN",
    review: "[A review from a corporate customer about scheduled dispatch or distribution goes here.]",
    category: "Corporate",
    placeholder: true,
  },
];

export const faqs = [
  {
    q: "How do I book a delivery?",
    a: "Fill in the booking form with your pickup location, destination, package details and preferred speed, then choose Get Delivery Quote. Our team will confirm the price and pickup with you.",
  },
  {
    q: "How can I track my shipment?",
    a: "Enter your tracking number on the Track Shipment page. You will see the current status, origin, destination, estimated delivery date and each stage of the journey.",
  },
  {
    q: "Do you deliver outside Lagos?",
    a: "Yes. The coverage map lists the cities on our network. If yours is not listed, use the availability checker and ask our team about it.",
  },
  {
    q: "How much does delivery cost?",
    a: "The price depends on your pickup location, destination, package weight and delivery speed. Request a quote and you will know the cost before you commit.",
  },
  {
    q: "Do you offer same-day delivery?",
    a: "Yes, within supported locations. Choose Same-day delivery when you book and we will confirm whether it is available for your route.",
  },
  {
    q: "Can businesses partner with you?",
    a: "Yes. We work with online stores, retailers, wholesalers and corporate organisations that need regular distribution or fulfilment. Send us your requirements from the Contact page.",
  },
  {
    q: "What happens if my package is delayed?",
    a: "Check your tracking number for the latest status first. If the estimated date has passed, contact support with your tracking number so we can look into it.",
  },
  {
    q: "Do you offer cash-on-delivery services?",
    a: "Ask our team before you book. We will tell you whether cash on delivery is available for your route and type of order.",
  },
];
