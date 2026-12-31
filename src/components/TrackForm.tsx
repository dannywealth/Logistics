"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Package } from "lucide-react";

/** Hero widget. Hands the number to the full tracking page. */
export function TrackForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      className="track-widget"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const number = String(new FormData(e.currentTarget).get("number")).trim();
        if (!number) return setError("Enter your tracking number");
        router.push(`/track?number=${encodeURIComponent(number)}`);
      }}
    >
      <span className="track-widget-icon">
        <Package aria-hidden="true" />
      </span>
      <div className="track-widget-field">
        <label htmlFor="hero-track">Shipment tracking number</label>
        <input
          id="hero-track"
          name="number"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Enter your number"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "hero-track-error" : undefined}
          onChange={() => setError("")}
        />
        {error && (
          <p id="hero-track-error" className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button className="btn btn-primary">Track Shipment</button>
    </form>
  );
}
