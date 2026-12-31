"use client";

import { LoaderCircle } from "lucide-react";
import { services } from "@/content/services";
import { submitEnquiry } from "@/lib/api";
import { validateEnquiry } from "@/lib/validation";
import { Field } from "./Field";
import { SubmissionResult } from "./SubmissionResult";
import { useSubmission } from "./useSubmission";

export function EnquiryForm() {
  const { form, errors, state, data, onSubmit, clearError, reset } = useSubmission(validateEnquiry, submitEnquiry);
  const done = state === "sent" || state === "not_connected";
  return (
    <div className="panel">
      {done && data && (
        <SubmissionResult
          state={state}
          sentTitle="Quote request sent"
          sentText={`Thank you, ${data.name}. Our team will reply to ${data.email}.`}
          message={[
            "Hello, I would like a quote for my business.",
            `Name: ${data.name}`,
            data.business && `Business: ${data.business}`,
            `Email: ${data.email}`,
            `Phone: ${data.phone}`,
            `Service: ${data.service}`,
            data.message,
          ]
            .filter(Boolean)
            .join("\n")}
          resetLabel="Edit details"
          onReset={reset}
        />
      )}
      {/* Kept mounted while hidden so "Edit details" returns to what was typed. */}
      <form
        ref={form}
        hidden={done}
        onSubmit={onSubmit}
        onChange={(e) => clearError((e.target as unknown as { name: string }).name)}
        noValidate
        aria-label="Request a quote"
        className="form-grid"
      >
        <Field label="Full name" error={errors.name}>
          <input name="name" autoComplete="name" />
        </Field>
        <Field label="Business name" error={errors.business} optional>
          <input name="business" autoComplete="organization" />
        </Field>
        <Field label="Email" error={errors.email}>
          <input name="email" type="email" autoComplete="email" />
        </Field>
        <Field label="Phone number" error={errors.phone}>
          <input name="phone" type="tel" autoComplete="tel" placeholder="0803 123 4567" />
        </Field>
        <div className="full">
          <Field label="Service" error={errors.service}>
            <select name="service" defaultValue="">
              <option value="">Choose a service</option>
              {services.map((s) => (
                <option key={s.slug}>{s.title}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="full">
          <Field label="What do you need to move?" error={errors.message}>
            <textarea name="message" rows={5} placeholder="What you move, how often, and between which locations" />
          </Field>
        </div>
        <div className="form-submit">
          <button className="btn btn-primary btn-large" aria-disabled={state === "sending"}>
            {state === "sending" ? (
              <>
                <LoaderCircle className="spin" aria-hidden="true" /> Sending
              </>
            ) : (
              "Request a quote"
            )}
          </button>
          <p role="status" className={state === "error" ? "form-error" : "visually-hidden"}>
            {state === "error" && "Your request could not be sent. Check your connection and try again."}
            {state === "sending" && "Sending your request"}
          </p>
        </div>
      </form>
    </div>
  );
}
