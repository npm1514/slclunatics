"use server";

import {
  applicationEmail,
  isEmail,
  isRole,
  parseApplication,
  type Application,
  type FieldErrors,
} from "@/lib/contributors";
import { sendSignup } from "@/lib/mail";

export type NewsletterState = { status: "idle" | "done" | "error"; message?: string; email?: string };

export type ContributorState = {
  status: "idle" | "done" | "error";
  attempt: number;
  message?: string;
  errors?: FieldErrors;
  values?: Application;
};

const FAILED = "That didn't go through on our end. Try again in a few minutes, or message us on Facebook.";

// Hidden from people; bots that fill in every field give themselves away.
const isBot = (form: FormData) => Boolean(form.get("leave_blank"));

export async function joinNewsletter(
  _previous: NewsletterState,
  form: FormData,
): Promise<NewsletterState> {
  const done: NewsletterState = { status: "done", message: "You're on the list. See you under the moon." };
  if (isBot(form)) return done;

  const email = String(form.get("email") ?? "").trim();
  if (!isEmail(email)) {
    return { status: "error", message: "Enter an email address like name@example.com.", email };
  }

  const sent = await sendSignup({
    subject: `New email list signup: ${email}`,
    text: `${email} joined the email list.`,
    from: email,
  });
  return sent ? done : { status: "error", message: FAILED, email };
}

export async function applyToContribute(
  role: string,
  previous: ContributorState,
  form: FormData,
): Promise<ContributorState> {
  const attempt = previous.attempt + 1;
  if (!isRole(role)) return { status: "error", attempt, message: FAILED };
  if (isBot(form)) return { status: "done", attempt };

  const { values, errors, valid } = parseApplication(role, form);
  if (!valid) {
    return { status: "error", attempt, message: "Check the highlighted fields.", errors, values };
  }

  const sent = await sendSignup({ ...applicationEmail(values), from: values.email });
  return sent ? { status: "done", attempt } : { status: "error", attempt, message: FAILED, values };
}
