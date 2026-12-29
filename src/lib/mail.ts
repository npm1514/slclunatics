import "server-only";
import nodemailer from "nodemailer";

type Signup = { subject: string; text: string; from: string };

/** Emails a signup to the crew from the site's Gmail account. Returns whether it was sent. */
export async function sendSignup({ subject, text, from }: Signup): Promise<boolean> {
  const { GMAIL_USER, GMAIL_APP_PASSWORD, SIGNUP_EMAIL_TO, MOCK_SMTP_URL } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !SIGNUP_EMAIL_TO) {
    console.error("Signup not sent: set GMAIL_USER, GMAIL_APP_PASSWORD and SIGNUP_EMAIL_TO.");
    return false;
  }

  try {
    const server = MOCK_SMTP_URL
      ? { url: MOCK_SMTP_URL }
      : { service: "gmail", auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } };
    // Give up well before the visitor does if Gmail isn't answering.
    const timeouts = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 };
    await nodemailer.createTransport({ ...server, ...timeouts }).sendMail({
      from: { name: "SLC Lunatics website", address: GMAIL_USER },
      to: SIGNUP_EMAIL_TO,
      // Hitting reply writes to the person who signed up.
      replyTo: { name: "", address: from },
      subject,
      text,
    });
    return true;
  } catch (error) {
    console.error("Signup not sent:", error);
    return false;
  }
}
