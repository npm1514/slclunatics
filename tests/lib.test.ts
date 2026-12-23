import assert from "node:assert/strict";
import { test } from "node:test";
import { applicationEmail, isEmail, parseApplication } from "../src/lib/contributors.ts";
import { isListed, lowestPrice, saleState, toEvent, type ApiEvent } from "../src/lib/events.ts";

const now = 1_800_000_000;

function make(overrides: Partial<ApiEvent> = {}): ApiEvent {
  return {
    id: "ev_1",
    name: "Test",
    description: null,
    status: "published",
    hidden: "false",
    private: "false",
    unavailable: "false",
    unavailable_status: null,
    tickets_available: "true",
    tickets_available_at: null,
    tickets_unavailable_at: null,
    ticket_types: [{ name: "GA", price: 3600, booking_fee: 225, status: "on_sale" }],
    checkout_url: "https://example.com/",
    url: "https://example.com/",
    currency: "usd",
    timezone: "America/Denver",
    online_event: "false",
    start: { iso: "2027-02-13T20:00:00-07:00", unix: 1802574000 },
    end: { iso: "2027-02-14T02:00:00-07:00", unix: 1802595600 },
    images: null,
    venue: { name: "TBA", postal_code: null },
    ...overrides,
  };
}

test("drafts, hidden, private and finished events are not listed", () => {
  assert.equal(isListed(make(), now), true);
  assert.equal(isListed(make({ status: "draft" }), now), false);
  assert.equal(isListed(make({ hidden: "true" }), now), false);
  assert.equal(isListed(make({ private: "true" }), now), false);
  assert.equal(isListed(make(), 1802595600), false);
});

test("sale state follows Ticket Tailor's status and sale window", () => {
  const soldOut = { name: "GA", price: 1, booking_fee: 0, status: "sold_out" } as const;
  assert.equal(saleState(make(), now), "on_sale");
  assert.equal(saleState(make({ ticket_types: [soldOut] }), now), "sold_out");
  assert.equal(saleState(make({ tickets_available_at: now + 60 }), now), "not_yet");
  assert.equal(saleState(make({ tickets_unavailable_at: now - 60 }), now), "closed");
  assert.equal(saleState(make({ status: "sales_closed" }), now), "closed");
  assert.equal(saleState(make({ unavailable: "true" }), now), "closed");
});

test("lowest price includes fees and skips tickets that can't be bought", () => {
  assert.equal(lowestPrice(make()), "$38.25");
  assert.equal(
    lowestPrice(
      make({
        ticket_types: [
          { name: "Early", price: 1000, booking_fee: 0, status: "sold_out" },
          { name: "GA", price: 4600, booking_fee: 275, status: "on_sale" },
        ],
      }),
    ),
    "$48.75",
  );
  assert.equal(
    lowestPrice(make({ ticket_types: [{ name: "Free", price: 0, booking_fee: null, status: "on_sale" }] })),
    "Free",
  );
});

test("tickets with none left count as sold out, even while marked on sale", () => {
  const gone = { name: "Pre-Sales", price: 3600, booking_fee: 225, status: "on_sale", quantity: 0 } as const;
  const left = { name: "GA", price: 4600, booking_fee: 275, status: "on_sale", quantity: 996 } as const;
  assert.equal(lowestPrice(make({ ticket_types: [gone, left] })), "$48.75");
  assert.equal(saleState(make({ ticket_types: [gone, left] }), now), "on_sale");
  assert.equal(saleState(make({ ticket_types: [gone] }), now), "sold_out");
});

test("dates are shown in the event's own time zone", () => {
  const event = toEvent(make(), now);
  assert.deepEqual(event.date, { weekday: "Saturday", month: "Feb", day: "13", year: "2027" });
  assert.equal(event.timeRange, "8 PM to 2 AM");
  assert.equal(event.venue, "Location to be announced");
});

test("email check", () => {
  assert.ok(isEmail("a.b+c@example.co"));
  for (const bad of ["", "nope", "a@b", "a b@c.de"]) assert.equal(isEmail(bad), false);
});

test("contributor form validates and builds the email", () => {
  const empty = parseApplication("artist", new FormData());
  assert.equal(empty.valid, false);
  assert.deepEqual(Object.keys(empty.errors), ["name", "email", "about"]);

  const form = new FormData();
  form.set("name", "Moon\r\nBcc: x");
  form.set("email", "moon@example.com");
  form.set("link", "example.com/moon");
  form.append("interests", "Performer");
  form.append("interests", "Not an option");
  form.set("about", "Aerialist");
  const { valid, values } = parseApplication("artist", form);
  assert.equal(valid, true);
  assert.deepEqual(values.interests, ["Performer"]);
  const email = applicationEmail(values);
  assert.equal(email.subject, "New artist signup: Moon Bcc: x");
  assert.match(email.text, /Link: https:\/\/example\.com\/moon/);
});
