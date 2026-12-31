import { NextResponse } from "next/server";
import type { SubmitResult } from "./types";

const reply = (body: SubmitResult, status = 200) => NextResponse.json(body, { status });

/** Validates a form post and forwards it to the configured webhook. */
export async function handleSubmission(
  req: Request,
  webhookUrl: string | undefined,
  validate: (raw: Record<string, unknown>) => { data: unknown; errors: object },
) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return reply({ status: "invalid", errors: {} }, 400);
  }
  if (typeof raw !== "object" || raw === null) return reply({ status: "invalid", errors: {} }, 400);

  const { data, errors } = validate(raw as Record<string, unknown>);
  if (Object.keys(errors).length) {
    return reply({ status: "invalid", errors: errors as Record<string, string> }, 422);
  }
  // No backend yet: say so, and let the form offer WhatsApp instead.
  if (!webhookUrl) return reply({ status: "not_connected" });

  try {
    const token = process.env.WEBHOOK_TOKEN;
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify({ ...(data as object), submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    return reply({ status: "sent" });
  } catch (err) {
    console.error("Form forwarding failed:", err);
    return reply({ status: "error" }, 502);
  }
}
