// Sample events, in the shape Ticket Tailor's API returns. Shown whenever
// TICKET_TAILOR_API_KEY is not set: see getEvents in ticket-tailor.ts.
import type { ApiEvent, ApiTicketType } from "./events";

const DAY = 86400;
const time = (unix: number) => ({ unix, iso: new Date(unix * 1000).toISOString() });
const type = (
  name: string,
  price: number,
  booking_fee: number,
  status: ApiTicketType["status"] = "on_sale",
): ApiTicketType => ({ name, price, booking_fee, status });
const event = (
  id: string,
  name: string,
  start: number,
  overrides: Partial<ApiEvent> = {},
): ApiEvent => ({
  id,
  name,
  description: "<p>Sample description.</p>",
  status: "published",
  hidden: "false",
  private: "false",
  unavailable: "false",
  unavailable_status: null,
  tickets_available: "true",
  tickets_available_at: null,
  tickets_unavailable_at: null,
  ticket_types: [type("General Admission", 1500, 100)],
  // The real Night Circus checkout, so the embed has something to show.
  checkout_url:
    "https://www.tickettailor.com/checkout/view-event/id/9620487/chk/0db6331ecd10b605a4fe3424d4e44cdf/",
  url: "https://www.tickettailor.com/events/slclunatics/2573918",
  currency: "usd",
  timezone: "America/Denver",
  online_event: "false",
  start: time(start),
  end: time(start + 6 * 3600),
  images: {
    header:
      "https://uploads.tickettailorassets.com/c_scale,w_800/v1/production/userfiles/abiq4rgkacykomdcmenh.jpg",
  },
  venue: { name: "Sample Venue", postal_code: "84101" },
  ...overrides,
});
// Feb 13, 2027, 8 PM in Salt Lake City, like the real event.
const NIGHT_CIRCUS_START = 1802574000;

export function sampleEvents(now: number): ApiEvent[] {
  return [
    event("ev_1", "The Night Circus | A Menagerie of Fire", NIGHT_CIRCUS_START, {
      description:
        "<h2>This year there will be fire</h2><p>An immersive celebration of love, mystery and connection.</p><script>window.hacked = true</script><p onclick=\"alert(1)\">21+. Doors at 7 PM.</p>",
      ticket_types: [
        type("Pre-Sales", 3600, 225),
        type("General Admission", 4600, 275),
        type("Day of Show", 5600, 300),
      ],
      venue: { name: "TBA", postal_code: "84116" },
    }),
    event("ev_2", "Sample: sold out open mic", now + 12 * DAY, {
      ticket_types: [type("General Admission", 1500, 100, "sold_out")],
      tickets_available: "false",
    }),
    event("ev_3", "Sample: free pop-up with an unusually long name that has to wrap onto several lines", now + 90 * DAY, {
      ticket_types: [type("Free entry", 0, 0)],
    }),
    event("ev_4", "Sample: not on sale yet", now + 120 * DAY, { tickets_available_at: now + 30 * DAY }),
    event("ev_hidden", "Should never appear", now + 20 * DAY, { hidden: "true" }),
  ];
}
