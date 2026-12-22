import "server-only";
import { cacheLife } from "next/cache";
import sanitizeHtml from "sanitize-html";
import { isListed, toEvent, type ApiEvent, type LunaticEvent } from "./events";
import { sampleEvents } from "./sample-events";

const API_URL = process.env.TICKET_TAILOR_API_URL || "https://api.tickettailor.com";
const PAGE_SIZE = 100;

export type EventsResult =
  | { ok: true; events: LunaticEvent[]; sample: boolean }
  // Pages show Ticket Tailor's own box office instead, so tickets stay buyable.
  | { ok: false };

async function fetchUpcoming(apiKey: string, nowUnix: number): Promise<ApiEvent[]> {
  const all: ApiEvent[] = [];
  let cursor: string | undefined;

  for (;;) {
    const params = new URLSearchParams({
      "end_at.gte": String(nowUnix),
      status: "published,sales_closed",
      limit: String(PAGE_SIZE),
    });
    if (cursor) params.set("starting_after", cursor);

    const response = await fetch(`${API_URL}/v1/events?${params}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${Buffer.from(apiKey).toString("base64")}`,
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Ticket Tailor responded ${response.status}`);

    const page: ApiEvent[] = (await response.json()).data;
    all.push(...page);
    if (page.length < PAGE_SIZE) return all;
    cursor = page[page.length - 1].id;
  }
}

function cleanDescription(html: string | null): string | null {
  if (!html) return null;
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "loading"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    transformTags: {
      // The page title is the only h1, so headings in descriptions start at h3.
      h1: "h3",
      h2: "h3",
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
      img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }),
    },
  });
}

function prepare(events: ApiEvent[], now: number): LunaticEvent[] {
  return events
    .filter((event) => isListed(event, now))
    .map((event) => toEvent(event, now))
    .map((event) => ({ ...event, descriptionHtml: cleanDescription(event.descriptionHtml) }))
    .sort((a, b) => a.startUnix - b.startUnix);
}

export async function getEvents(): Promise<EventsResult> {
  "use cache";
  // The server refetches every minute. Browsers may reuse a list for 5 minutes, the
  // shortest time Next.js accepts for prefetching it ahead of a click. Checkout
  // always shows live availability, so a slightly old list can't oversell.
  cacheLife({ stale: 300, revalidate: 60, expire: 3600 });

  const now = Math.floor(Date.now() / 1000);
  const apiKey = process.env.TICKET_TAILOR_API_KEY;
  if (!apiKey) {
    // Only `next dev` gets samples. The live site must never offer made-up events.
    if (process.env.NODE_ENV === "development") {
      return { ok: true, events: prepare(sampleEvents(now), now), sample: true };
    }
    console.warn("TICKET_TAILOR_API_KEY is not set; showing the Ticket Tailor widget instead.");
    return { ok: false };
  }

  try {
    return { ok: true, events: prepare(await fetchUpcoming(apiKey, now), now), sample: false };
  } catch (error) {
    console.error("Could not load events from Ticket Tailor:", error);
    return { ok: false };
  }
}
