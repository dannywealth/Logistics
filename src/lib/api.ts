import type { SubmitResult, TrackingResult } from "./types";

// Browser-side client. Components never call fetch directly.
async function submit(path: string, body: unknown): Promise<SubmitResult> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await res.json()) as SubmitResult;
  } catch {
    return { status: "error" };
  }
}

export const submitBooking = (body: unknown) => submit("/api/quote", body);
export const submitEnquiry = (body: unknown) => submit("/api/contact", body);

export async function trackShipment(number: string): Promise<TrackingResult> {
  try {
    const res = await fetch(`/api/tracking?number=${encodeURIComponent(number)}`);
    return (await res.json()) as TrackingResult;
  } catch {
    return { status: "error" };
  }
}
