"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, LoaderCircle, MapPin, Search } from "lucide-react";
import { whatsappLink } from "@/content/site";
import { placeCode } from "@/content/coverage";
import { trackShipment } from "@/lib/api";
import { sampleNumbers } from "@/lib/sample-shipments";
import { stages, type TrackingResult } from "@/lib/types";
import { PlayText } from "./PlayText";

const TZ = "Africa/Lagos";
const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(new Date(iso));
const time = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ }).format(new Date(iso));

export function Tracking({ initialNumber, headingLevel: H = "h2" }: { initialNumber?: string; headingLevel?: "h1" | "h2" }) {
  const [number, setNumber] = useState(initialNumber ?? "");
  const [searched, setSearched] = useState("");
  const [result, setResult] = useState<TrackingResult | "loading" | null>("loading");
  const [error, setError] = useState("");

  const run = useCallback(async (value: string, wait = 600) => {
    setError("");
    setSearched(value);
    setResult("loading");
    const [res] = await Promise.all([trackShipment(value), new Promise((r) => setTimeout(r, wait))]);
    setResult(res);
  }, []);

  // Open on the number passed in, or a labelled sample so the display is never empty.
  useEffect(() => {
    let live = true;
    trackShipment(initialNumber || sampleNumbers[0]).then((res) => {
      if (!live) return;
      setSearched(initialNumber || sampleNumbers[0]);
      setResult(!initialNumber && res.status !== "found" ? null : res);
    });
    return () => {
      live = false;
    };
  }, [initialNumber]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = number.trim().toUpperCase();
    if (!value) return setError("Enter your tracking number");
    run(value);
  }

  return (
    <section className="section tracking" id="track">
      <div className="wrap tracking-grid">
        <div>
          <H data-reveal>
            <PlayText text="Your delivery. *Always within reach.*" />
          </H>
          <p className="lead">Stay informed at every stage of your delivery journey.</p>
        </div>
        <form onSubmit={onSubmit} noValidate className="track-form">
          <label htmlFor="track-number">Tracking number</label>
          <div className="track-input">
            <Search aria-hidden="true" />
            <input
              id="track-number"
              value={number}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="e.g. SAMPLE-1001"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "track-error" : "track-samples"}
              onChange={(e) => {
                setNumber(e.target.value);
                setError("");
              }}
            />
            <button className="btn btn-primary" aria-disabled={result === "loading"}>
              Track Now
            </button>
          </div>
          {error && (
            <p id="track-error" className="field-error" role="alert">
              {error}
            </p>
          )}
          <p className="samples" id="track-samples">
            Try a sample:
            {sampleNumbers.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setNumber(s);
                  run(s);
                }}
              >
                {s}
              </button>
            ))}
          </p>
        </form>

        <div className="track-result" aria-live="polite" aria-busy={result === "loading"}>
          {result === "loading" && (
            <p className="track-message">
              <LoaderCircle className="spin" aria-hidden="true" /> Finding your shipment
            </p>
          )}
          {result && result !== "loading" && result.status === "error" && (
            <div className="track-message">
              <h3>Tracking is not responding</h3>
              <p>Wait a moment, then choose Track Now again.</p>
            </div>
          )}
          {result && result !== "loading" && result.status === "not_found" && (
            <div className="track-message">
              <h3>No shipment found for {searched}</h3>
              <p>
                {result.connected
                  ? "Check the number on your receipt or confirmation message and try again."
                  : "Live tracking is not connected on this preview site, so only the sample numbers work. For a real shipment, ask our team."}
              </p>
              <a className="btn btn-outline" href={whatsappLink(`Hello, please help me track ${searched}.`)} target="_blank" rel="noreferrer">
                Ask on WhatsApp
              </a>
            </div>
          )}
          {result && result !== "loading" && result.status === "found" && (
            <Shipment key={result.shipment.number} result={result} />
          )}
        </div>
      </div>
    </section>
  );
}

function Shipment({ result }: { result: Extract<TrackingResult, { status: "found" }> }) {
  const s = result.shipment;
  const delivered = s.stage === stages.length - 1;
  return (
    <>
      {result.source === "sample" && (
        <p className="sample-banner">
          <strong>Sample data.</strong> This is a demonstration, not a real shipment.
        </p>
      )}
      <div className="shipment-top">
        <div>
          <span className="shipment-number">{s.number}</span>
          <h3>{stages[s.stage]}</h3>
        </div>
        <dl>
          <div>
            <dt>Origin</dt>
            <dd>
              <b aria-hidden="true">{placeCode(s.origin)}</b>
              {s.origin}
            </dd>
          </div>
          <div>
            <dt>Destination</dt>
            <dd>
              <b aria-hidden="true">{placeCode(s.destination)}</b>
              {s.destination}
            </dd>
          </div>
          <div>
            <dt>{delivered ? "Delivered on" : "Estimated delivery date"}</dt>
            <dd>{day(delivered ? s.events[s.events.length - 1].at : s.estimatedDelivery)}</dd>
          </div>
        </dl>
      </div>
      <ol className="timeline" style={{ "--progress": s.stage / (stages.length - 1) } as React.CSSProperties}>
        {stages.map((name, i) => {
          const event = s.events.find((e) => e.stage === i);
          const status = i < s.stage || delivered ? "done" : i === s.stage ? "current" : "next";
          return (
            <li key={name} data-status={status} aria-current={i === s.stage ? "step" : undefined}>
              <span className="timeline-dot">
                {status === "done" && <Check aria-hidden="true" />}
                {status === "current" && <MapPin aria-hidden="true" />}
              </span>
              <strong>{name}</strong>
              {event ? (
                <span>
                  {event.place}
                  <br />
                  {time(event.at)}
                </span>
              ) : (
                <span>Not yet</span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="shipment-help">
        Something not right? <Link href="/contact">Contact support</Link>
      </p>
    </>
  );
}
