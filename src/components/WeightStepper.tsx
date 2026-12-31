"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

const MAX = 30000;

/** A drum-style number roller around a normal text input, so typing works too. */
export function WeightStepper({
  value,
  onChange,
  ...control
}: {
  value: string;
  onChange: (v: string) => void;
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [roll, setRoll] = useState({ dir: "", key: 0 });
  const n = parseFloat(value) || 0;
  const step = n >= 100 ? 10 : n >= 20 ? 5 : 1;
  const next = (d: 1 | -1) => Math.min(MAX, Math.max(1, Math.round(n) + d * step));
  const move = (d: 1 | -1) => {
    onChange(String(next(d)));
    setRoll((r) => ({ dir: d > 0 ? "up" : "down", key: r.key + 1 }));
  };
  return (
    <div className="stepper">
      <button type="button" onClick={() => move(-1)} disabled={n <= 1} aria-label="Reduce weight">
        <Minus aria-hidden="true" />
      </button>
      <div className="drum">
        <span className="drum-ghost" aria-hidden="true">
          {n > 1 ? next(-1) : ""}
        </span>
        <div className="drum-value" key={roll.key} data-dir={roll.dir}>
          <input
            {...control}
            name="weightKg"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            style={{ width: `${Math.max(value.length, 1) + 0.4}ch` }}
            onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, "").slice(0, 7))}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                onChange(String(next(e.key === "ArrowUp" ? 1 : -1)));
              }
            }}
          />
          <span>kg</span>
        </div>
        <span className="drum-ghost" aria-hidden="true">
          {next(1)}
        </span>
      </div>
      <button type="button" onClick={() => move(1)} aria-label="Increase weight">
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}
