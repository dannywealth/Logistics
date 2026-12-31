export const packageTypes = [
  "Documents",
  "Small parcel",
  "Clothing and accessories",
  "Electronics",
  "Food items",
  "Fragile items",
  "Bulk or commercial goods",
] as const;

export const speeds = [
  { id: "same-day", label: "Same-day delivery", note: "Within supported locations" },
  { id: "next-day", label: "Next-day delivery", note: "Arrives the day after pickup" },
  { id: "standard", label: "Standard delivery", note: "For less urgent packages" },
] as const;
export type SpeedId = (typeof speeds)[number]["id"];

export type BookingRequest = {
  pickup: string;
  destination: string;
  packageType: string;
  weightKg: number;
  speed: SpeedId;
  name: string;
  phone: string;
  email: string;
};

export type EnquiryRequest = {
  name: string;
  business: string;
  email: string;
  phone: string;
  service: string;
  message: string;
};

export const stages = [
  "Order Received",
  "Package Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
] as const;

/** What TRACKING_API_URL/{number} must return. */
export type Shipment = {
  number: string;
  origin: string;
  destination: string;
  /** ISO date, e.g. 2027-01-04 */
  estimatedDelivery: string;
  /** Index into `stages` of the latest completed stage. */
  stage: number;
  /** One entry per completed stage, ISO date-times. */
  events: { stage: number; at: string; place: string }[];
};

export type TrackingResult =
  | { status: "found"; source: "live" | "sample"; shipment: Shipment }
  | { status: "not_found"; connected: boolean }
  | { status: "error" };

export type SubmitResult =
  | { status: "sent" }
  | { status: "not_connected" }
  | { status: "invalid"; errors: Record<string, string> }
  | { status: "error" };
