"use client";

import { useActionState, useEffect, useRef } from "react";
import { applyToContribute, type ContributorState } from "@/app/actions";
import { roleInfo, type FieldErrors, type Role } from "@/lib/contributors";
import { Honeypot } from "./honeypot";

const initial: ContributorState = { status: "idle", attempt: 0 };

type FieldProps = {
  name: keyof FieldErrors | "phone";
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  multiline?: boolean;
} & Pick<React.ComponentProps<"input">, "type" | "autoComplete" | "defaultValue" | "inputMode">;

function Field({ name, label, hint, error, optional, multiline, ...input }: FieldProps) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  const shared = {
    id: name,
    name,
    required: !optional,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
  };
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {optional && <span className="optional"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea rows={5} {...shared} defaultValue={input.defaultValue} />
      ) : (
        <input {...shared} {...input} />
      )}
      {error && (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContributorForm({ role }: { role: Role }) {
  const info = roleInfo[role];
  const [state, action, pending] = useActionState(applyToContribute.bind(null, role), initial);
  const { errors = {}, values } = state;
  const result = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.attempt > 0) result.current?.focus();
  }, [state.attempt]);

  if (state.status === "done") {
    return (
      <div className="form-done">
        <h2>Thank you</h2>
        <p ref={result} tabIndex={-1}>
          Your details are with the crew. We&rsquo;ll write to the email address you gave us.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="contributor-form" noValidate>
      {state.status === "error" && (
        <p ref={result} tabIndex={-1} className="form-error" role="alert">
          {state.message}
        </p>
      )}
      {/* React clears the form after each submit; the key refills it with what was typed. */}
      <div key={state.attempt} className="fields">
        <Field name="name" label="Name" autoComplete="name" defaultValue={values?.name} error={errors.name} />
        <Field
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={values?.email}
          error={errors.email}
        />
        <Field name="phone" label="Phone" type="tel" autoComplete="tel" optional defaultValue={values?.phone} />
        {info.interests && (
          <fieldset className="field">
            <legend>{info.interests.label}</legend>
            {info.interests.options.map((option) => (
              <label key={option} className="check">
                <input
                  type="checkbox"
                  name="interests"
                  value={option}
                  defaultChecked={values?.interests.includes(option)}
                />
                {option}
              </label>
            ))}
          </fieldset>
        )}
        {info.link && (
          <Field
            name="link"
            label={info.link.label}
            hint={info.link.hint}
            inputMode="url"
            optional
            defaultValue={values?.link}
            error={errors.link}
          />
        )}
        <Field
          name="about"
          label={info.about.label}
          hint={info.about.hint}
          optional={!info.about.required}
          multiline
          defaultValue={values?.about}
          error={errors.about}
        />
      </div>
      <Honeypot />
      <button className="button" disabled={pending}>
        {pending ? "Sending…" : "Send signup"}
      </button>
    </form>
  );
}
