"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { servedCities } from "@/content/coverage";
import { submitBooking } from "@/lib/api";
import { packageTypes, speeds, type SpeedId } from "@/lib/types";
import { validateBooking } from "@/lib/validation";
import { Field } from "./Field";
import { ShippingLabel } from "./ShippingLabel";
import { SubmissionResult } from "./SubmissionResult";
import { useSubmission } from "./useSubmission";
import { WeightStepper } from "./WeightStepper";
import { PlayText } from "./PlayText";

const empty = { pickup: "", destination: "", packageType: "", name: "", phone: "", email: "" };

export function Booking({ defaultSpeed = "same-day" }: { defaultSpeed?: SpeedId }) {
  const [values, setValues] = useState(empty);
  const [weight, setWeight] = useState("2");
  const [speed, setSpeed] = useState<SpeedId>(defaultSpeed);
  const { form, errors, state, data, onSubmit, clearError, reset } = useSubmission(validateBooking, submitBooking);

  const bind = (name: keyof typeof empty) => ({
    name,
    value: values[name],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      clearError(name);
    },
  });
  const speedLabel = speeds.find((s) => s.id === speed)!.label;
  const done = state === "sent" || state === "not_connected";

  return (
    <section className="section booking" id="book">
      <div className="wrap">
        <h2 data-reveal>
          <PlayText text="Let’s get your delivery moving." />
        </h2>
        <div className="booking-grid">
          <div className="panel">
            {done && data ? (
              <SubmissionResult
                state={state}
                sentTitle="Quote request sent"
                sentText={`We have your request for ${data.pickup} to ${data.destination}. Our team will contact you on ${data.phone} with a price.`}
                message={[
                  "Hello, I would like a delivery quote.",
                  `Pickup: ${data.pickup}`,
                  `Destination: ${data.destination}`,
                  `Package: ${data.packageType}, ${data.weightKg} kg`,
                  `Speed: ${speedLabel}`,
                  `Name: ${data.name}`,
                  `Phone: ${data.phone}`,
                  data.email && `Email: ${data.email}`,
                ]
                  .filter(Boolean)
                  .join("\n")}
                resetLabel="Edit details"
                onReset={reset}
              />
            ) : (
              <form ref={form} onSubmit={onSubmit} noValidate aria-label="Book a delivery" className="form-grid">
                <Field label="Pickup location" error={errors.pickup}>
                  <input {...bind("pickup")} list="cities" placeholder="Area and city, e.g. Ikeja, Lagos" autoComplete="off" />
                </Field>
                <Field label="Delivery destination" error={errors.destination}>
                  <input {...bind("destination")} list="cities" placeholder="Area and city, e.g. Wuse 2, Abuja" autoComplete="off" />
                </Field>
                <datalist id="cities">
                  {servedCities.map((c) => (
                    <option key={c.code} value={c.name} />
                  ))}
                </datalist>
                <Field label="Package type" error={errors.packageType}>
                  <select {...bind("packageType")}>
                    <option value="">Choose a type</option>
                    {packageTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Package weight" error={errors.weightKg}>
                  <WeightStepper
                    value={weight}
                    onChange={(v) => {
                      setWeight(v);
                      clearError("weightKg");
                    }}
                  />
                </Field>
                <fieldset className="speeds">
                  <legend>Delivery speed</legend>
                  {speeds.map((s) => (
                    <label key={s.id} data-checked={speed === s.id}>
                      <input type="radio" name="speed" value={s.id} checked={speed === s.id} onChange={() => setSpeed(s.id)} />
                      <strong>{s.label}</strong>
                      <span>{s.note}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset className="contact-fields">
                  <legend>Your contact details</legend>
                  <Field label="Full name" error={errors.name}>
                    <input {...bind("name")} autoComplete="name" />
                  </Field>
                  <Field label="Phone number" error={errors.phone}>
                    <input {...bind("phone")} type="tel" autoComplete="tel" placeholder="0803 123 4567" />
                  </Field>
                  <Field label="Email" error={errors.email} optional>
                    <input {...bind("email")} type="email" autoComplete="email" />
                  </Field>
                </fieldset>
                <div className="form-submit">
                  <button className="btn btn-primary btn-large" aria-disabled={state === "sending"}>
                    {state === "sending" ? (
                      <>
                        <LoaderCircle className="spin" aria-hidden="true" /> Preparing your request
                      </>
                    ) : (
                      "Get delivery quote"
                    )}
                  </button>
                  <p role="status" className={state === "error" ? "form-error" : "visually-hidden"}>
                    {state === "error" && "Your request could not be sent. Check your connection and try again."}
                    {state === "sending" && "Sending your request"}
                  </p>
                </div>
              </form>
            )}
          </div>
          <div className="booking-label">
            <ShippingLabel
              from={values.pickup}
              to={values.destination}
              packageType={values.packageType}
              weight={weight}
              speed={speedLabel.replace(" delivery", "")}
              recipient={values.name}
              stamp={state === "sent" ? "Quote requested" : undefined}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
