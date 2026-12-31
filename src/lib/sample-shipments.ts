import type { Shipment } from "./types";

/** Demonstration data only. Never served once TRACKING_API_URL is set. */
export const sampleNumbers = ["SAMPLE-1001", "SAMPLE-1002", "SAMPLE-1003"];

const HOUR = 3_600_000;

export function getSample(number: string, now = Date.now()): Shipment | undefined {
  const at = (hours: number) => new Date(now + hours * HOUR).toISOString();
  const all: Shipment[] = [
    {
      number: "SAMPLE-1001",
      origin: "Ikeja, Lagos",
      destination: "Wuse 2, Abuja",
      estimatedDelivery: at(24),
      stage: 2,
      events: [
        { stage: 0, at: at(-27), place: "Online booking" },
        { stage: 1, at: at(-23), place: "Ikeja, Lagos" },
        { stage: 2, at: at(-5), place: "On the road to Abuja" },
      ],
    },
    {
      number: "SAMPLE-1002",
      origin: "Yaba, Lagos",
      destination: "Lekki Phase 1, Lagos",
      estimatedDelivery: at(2),
      stage: 3,
      events: [
        { stage: 0, at: at(-6), place: "Online booking" },
        { stage: 1, at: at(-4), place: "Yaba, Lagos" },
        { stage: 2, at: at(-3), place: "Lagos" },
        { stage: 3, at: at(-1), place: "Lekki, Lagos" },
      ],
    },
    {
      number: "SAMPLE-1003",
      origin: "Bodija, Ibadan",
      destination: "GRA, Port Harcourt",
      estimatedDelivery: at(-26),
      stage: 4,
      events: [
        { stage: 0, at: at(-98), place: "Online booking" },
        { stage: 1, at: at(-94), place: "Bodija, Ibadan" },
        { stage: 2, at: at(-74), place: "On the road to Port Harcourt" },
        { stage: 3, at: at(-31), place: "Port Harcourt" },
        { stage: 4, at: at(-26), place: "GRA, Port Harcourt" },
      ],
    },
  ];
  return all.find((s) => s.number === number);
}
