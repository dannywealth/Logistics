"use client";

import { useEffect, useRef } from "react";
import { Check, Info } from "lucide-react";
import { whatsappLink } from "@/content/site";
import type { SubmitState } from "./useSubmission";
import { WhatsAppIcon } from "./WhatsAppIcon";

/** Shown in place of a form once it has been submitted. */
export function SubmissionResult({
  state,
  sentTitle,
  sentText,
  message,
  onReset,
  resetLabel,
}: {
  state: SubmitState;
  sentTitle: string;
  sentText: string;
  message: string;
  onReset: () => void;
  resetLabel: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const sent = state === "sent";
  return (
    <div className="result">
      <span className="result-icon" data-sent={sent}>
        {sent ? <Check aria-hidden="true" /> : <Info aria-hidden="true" />}
      </span>
      <h3 ref={heading} tabIndex={-1}>
        {sent ? sentTitle : "Your details are ready, but not sent yet"}
      </h3>
      <p>
        {sent
          ? sentText
          : "Online requests are not connected on this preview site. Send the same details on WhatsApp and our team will take it from there."}
      </p>
      <div className="btn-row">
        <a className={`btn ${sent ? "btn-outline" : "btn-primary"}`} href={whatsappLink(message)} target="_blank" rel="noreferrer">
          <WhatsAppIcon /> {sent ? "Chat on WhatsApp" : "Send on WhatsApp"}
        </a>
        <button type="button" className="btn btn-outline" onClick={onReset}>
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
