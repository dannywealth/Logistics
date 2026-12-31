"use client";

import { useRef, useState, type FormEvent } from "react";
import type { SubmitResult } from "@/lib/types";

type Validator<T> = (raw: Record<string, unknown>) => { data: T; errors: Partial<Record<keyof T, string>> };
export type SubmitState = "idle" | "sending" | "sent" | "not_connected" | "error";

/** Validate, submit and track one form. Re-validates as the visitor fixes errors. */
export function useSubmission<T extends object>(validate: Validator<T>, send: (data: T) => Promise<SubmitResult>) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [state, setState] = useState<SubmitState>("idle");
  const [data, setData] = useState<T | null>(null);

  const focusFirstError = () =>
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const result = validate(Object.fromEntries(new FormData(e.currentTarget)));
    setErrors(result.errors);
    if (Object.keys(result.errors).length) return focusFirstError();

    setData(result.data);
    setState("sending");
    // Long enough for the loading state to be seen rather than flash.
    const [res] = await Promise.all([send(result.data), new Promise((r) => setTimeout(r, 600))]);
    if (res.status === "invalid") {
      setErrors(res.errors as Partial<Record<keyof T, string>>);
      setState("idle");
      return focusFirstError();
    }
    setState(res.status);
  }

  const clearError = (name: string) =>
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name as keyof T];
      return next;
    });

  return { form, errors, state, data, onSubmit, clearError, reset: () => setState("idle") };
}
