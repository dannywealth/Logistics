import { NextResponse } from "next/server";
import { getSample } from "@/lib/sample-shipments";
import type { Shipment, TrackingResult } from "@/lib/types";

const reply = (body: TrackingResult, status = 200) => NextResponse.json(body, { status });

export async function GET(req: Request) {
  const number = (new URL(req.url).searchParams.get("number") ?? "").trim().toUpperCase();
  const api = process.env.TRACKING_API_URL;

  if (!/^[A-Z0-9-]{4,40}$/.test(number)) return reply({ status: "not_found", connected: Boolean(api) }, 404);

  if (!api) {
    const shipment = getSample(number);
    return shipment
      ? reply({ status: "found", source: "sample", shipment })
      : reply({ status: "not_found", connected: false }, 404);
  }

  try {
    const token = process.env.TRACKING_API_TOKEN;
    const res = await fetch(`${api.replace(/\/$/, "")}/${number}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 404) return reply({ status: "not_found", connected: true }, 404);
    if (!res.ok) throw new Error(`Tracking API responded ${res.status}`);
    return reply({ status: "found", source: "live", shipment: (await res.json()) as Shipment });
  } catch (err) {
    console.error("Tracking lookup failed:", err);
    return reply({ status: "error" }, 502);
  }
}
