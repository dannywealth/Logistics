export type Service = { slug: string; title: string; description: string; image: string; alt: string; focus?: string };

export const services: Service[] = [
  {
    slug: "same-day-delivery",
    title: "Same-Day Delivery",
    description: "Fast and dependable delivery for urgent packages within supported locations.",
    image: "/images/same-day.webp",
    alt: "Dispatch rider carrying a branded orange delivery box through city traffic at night",
  },
  {
    slug: "nationwide-delivery",
    title: "Nationwide Delivery",
    description: "Reliable package transportation across major Nigerian cities and states.",
    image: "/images/truck.webp",
    alt: "White delivery truck on an open highway",
    focus: "20% 60%",
  },
  {
    slug: "ecommerce-fulfilment",
    title: "E-commerce Fulfilment",
    description:
      "End-to-end logistics support for online businesses, including storage, order processing, packaging and delivery.",
    image: "/images/cartons.webp",
    alt: "Cartons stacked on a pallet, ready for dispatch",
  },
  {
    slug: "corporate-logistics",
    title: "Corporate Logistics",
    description: "Dedicated logistics solutions for organisations, institutions and enterprise operations.",
    image: "/images/handshake.webp",
    alt: "Two business people shaking hands in an office",
    focus: "55% 50%",
  },
  {
    slug: "haulage-and-freight",
    title: "Haulage and Freight",
    description: "Efficient transportation of bulk goods and commercial shipments.",
    image: "/images/freight.webp",
    alt: "Rows of freight containers seen from above",
  },
  {
    slug: "warehousing-and-distribution",
    title: "Warehousing and Distribution",
    description: "Secure storage, inventory management and organised distribution solutions.",
    image: "/images/warehouse.webp",
    alt: "Orange forklift beside racks of packed goods in a warehouse",
  },
];
