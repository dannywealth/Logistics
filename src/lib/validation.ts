import { packageTypes, speeds, type BookingRequest, type EnquiryRequest } from "./types";

// Shared by the forms and the API routes, so both apply the same rules.
export type Errors<T> = Partial<Record<keyof T, string>>;

const NG_PHONE = /^(?:\+?234|0)[789][01]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const validPhone = (v: string) => NG_PHONE.test(v.replace(/[\s()-]/g, ""));

const PHONE_HELP = "Enter a Nigerian mobile number, e.g. 0803 123 4567";
const EMAIL_HELP = "Enter an email address like name@example.com";

export const MAX_WEIGHT = 30000;

export function validateBooking(raw: Record<string, unknown>) {
  const data: BookingRequest = {
    pickup: text(raw.pickup),
    destination: text(raw.destination),
    packageType: text(raw.packageType),
    weightKg: typeof raw.weightKg === "number" ? raw.weightKg : parseFloat(text(raw.weightKg)),
    speed: text(raw.speed) as BookingRequest["speed"],
    name: text(raw.name),
    phone: text(raw.phone),
    email: text(raw.email),
  };
  const errors: Errors<BookingRequest> = {};
  if (data.pickup.length < 3) errors.pickup = "Enter the pickup area and city";
  if (data.destination.length < 3) errors.destination = "Enter the delivery area and city";
  if (!(packageTypes as readonly string[]).includes(data.packageType)) errors.packageType = "Choose a package type";
  if (!(data.weightKg > 0)) errors.weightKg = "Enter a weight above 0 kg";
  else if (data.weightKg > MAX_WEIGHT) errors.weightKg = "For loads this heavy, talk to our team";
  if (!speeds.some((s) => s.id === data.speed)) errors.speed = "Choose a delivery speed";
  if (data.name.length < 2) errors.name = "Enter your name";
  if (!validPhone(data.phone)) errors.phone = PHONE_HELP;
  if (data.email && !EMAIL.test(data.email)) errors.email = EMAIL_HELP;
  return { data, errors };
}

export function validateEnquiry(raw: Record<string, unknown>) {
  const data: EnquiryRequest = {
    name: text(raw.name),
    business: text(raw.business),
    email: text(raw.email),
    phone: text(raw.phone),
    service: text(raw.service),
    message: text(raw.message, 2000),
  };
  const errors: Errors<EnquiryRequest> = {};
  if (data.name.length < 2) errors.name = "Enter your name";
  if (!EMAIL.test(data.email)) errors.email = EMAIL_HELP;
  if (!validPhone(data.phone)) errors.phone = PHONE_HELP;
  if (!data.service) errors.service = "Choose a service";
  if (data.message.length < 10) errors.message = "Tell us what you need to move, and how often";
  return { data, errors };
}
