"use server";

import { Resend } from "resend";
import {
  applicationEmail,
  isEmail,
  isRole,
  parseApplication,
  type Application,
  type FieldErrors,
} from "@/lib/contributors";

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

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Newsletter signup failed: RESEND_API_KEY is not set.");
    return { status: "error", message: FAILED, email };
  }

  const segment = process.env.RESEND_NEWSLETTER_SEGMENT_ID;
  try {
    const { error } = await new Resend(apiKey).contacts.create({
      email,
      unsubscribed: false,
      ...(segment && { segments: [{ id: segment }] }),
    });
    if (!error || /already exists/i.test(error.message)) return done;
    console.error("Newsletter signup failed:", error);
  } catch (error) {
    console.error("Newsletter signup failed:", error);
  }
  return { status: "error", message: FAILED, email };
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

  const { RESEND_API_KEY, EMAIL_FROM, CONTRIBUTOR_EMAIL_TO } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM || !CONTRIBUTOR_EMAIL_TO) {
    console.error("Contributor signup failed: set RESEND_API_KEY, EMAIL_FROM and CONTRIBUTOR_EMAIL_TO.");
    return { status: "error", attempt, message: FAILED, values };
  }

  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: EMAIL_FROM,
      to: CONTRIBUTOR_EMAIL_TO.split(",").map((address) => address.trim()),
      replyTo: values.email,
      ...applicationEmail(values),
    });
    if (!error) return { status: "done", attempt };
    console.error("Contributor signup failed:", error);
  } catch (error) {
    console.error("Contributor signup failed:", error);
  }
  return { status: "error", attempt, message: FAILED, values };
}
