import type { Metadata } from "next";
import { Tracking } from "@/components/Tracking";

export const metadata: Metadata = {
  title: "Track Shipment",
  description: "Enter your tracking number to see the status, route and estimated delivery date of your shipment.",
};

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ number?: string | string[] }> }) {
  const { number } = await searchParams;
  const initial = (Array.isArray(number) ? number[0] : number)?.trim().toUpperCase().slice(0, 40);
  return (
    <div className="tracking-page">
      <Tracking key={initial} initialNumber={initial || undefined} headingLevel="h1" />
    </div>
  );
}
