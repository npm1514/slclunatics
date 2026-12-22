"use client";

import { useActionState } from "react";
import { joinNewsletter, type NewsletterState } from "@/app/actions";
import { Honeypot } from "./honeypot";

const initial: NewsletterState = { status: "idle" };

export function NewsletterForm() {
  const [state, action, pending] = useActionState(joinNewsletter, initial);

  if (state.status === "done") {
    return (
      <p className="newsletter-done" role="status">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} className="newsletter-form" noValidate>
      <label htmlFor="newsletter-email">Email address</label>
      <div className="newsletter-row">
        <input
          key={state.email}
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          defaultValue={state.email}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? "newsletter-error" : undefined}
        />
        <button className="button" disabled={pending}>
          {pending ? "Signing up…" : "Sign up"}
        </button>
      </div>
      <Honeypot />
      {state.status === "error" && (
        <p id="newsletter-error" className="field-error" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
