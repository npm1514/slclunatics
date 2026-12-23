// Pure functions that turn Ticket Tailor's API objects into what the pages need.
// Field reference: https://developers.tickettailor.com/docs/api/get-all-events

type ApiTime = { iso: string; unix: number };

export type ApiTicketType = {
  name: string;
  price: number;
  booking_fee: number | null;
  /** How many are left. */
  quantity?: number | null;
  status: "on_sale" | "sold_out" | "unavailable" | "hidden" | "admin_only" | "locked";
};

// Ticket Tailor sends most booleans as the strings "true" and "false".
export type ApiEvent = {
  id: string;
  name: string;
  description: string | null;
  status: "draft" | "published" | "sales_closed";
  hidden: string;
  private: string;
  unavailable: string;
  unavailable_status: string | null;
  tickets_available: string | null;
  tickets_available_at: number | null;
  tickets_unavailable_at: number | null;
  ticket_types: ApiTicketType[] | null;
  checkout_url: string;
  url: string;
  currency: string;
  timezone: string;
  online_event: string;
  start: ApiTime;
  end: ApiTime;
  images: { header?: string; thumbnail?: string } | null;
  venue: { name: string | null; postal_code: string | null } | null;
};

export type SaleState = "on_sale" | "sold_out" | "not_yet" | "closed";

export type LunaticEvent = {
  id: string;
  name: string;
  descriptionHtml: string | null;
  image: string | null;
  startIso: string;
  endIso: string;
  startUnix: number;
  date: { weekday: string; month: string; day: string; year: string };
  timeRange: string;
  venue: string;
  sale: SaleState;
  saleLabel: string;
  priceFrom: string | null;
  checkoutUrl: string;
};

export function isListed(event: ApiEvent, nowUnix: number): boolean {
  return (
    event.status !== "draft" &&
    event.hidden !== "true" &&
    event.private !== "true" &&
    event.end.unix > nowUnix
  );
}

// Ticket Tailor leaves a type "on_sale" after its last ticket goes, with quantity 0.
const isSoldOut = (t: ApiTicketType) =>
  t.status === "sold_out" || (t.status === "on_sale" && t.quantity === 0);
const isBuyable = (t: ApiTicketType) => t.status === "on_sale" && !isSoldOut(t);

export function saleState(event: ApiEvent, nowUnix: number): SaleState {
  if (event.status === "sales_closed" || event.unavailable === "true") return "closed";
  if (event.tickets_unavailable_at && event.tickets_unavailable_at <= nowUnix) return "closed";
  if (event.tickets_available_at && event.tickets_available_at > nowUnix) return "not_yet";

  const types = event.ticket_types ?? [];
  if (types.some(isBuyable)) return "on_sale";
  if (types.some(isSoldOut)) return "sold_out";
  return event.tickets_available === "true" ? "on_sale" : "not_yet";
}

const saleLabels: Record<SaleState, string> = {
  on_sale: "Get tickets",
  sold_out: "Sold out",
  not_yet: "Not on sale yet",
  closed: "Sales closed",
};

/** Lowest price on sale, fees included, so nobody is surprised at checkout. */
export function lowestPrice(event: ApiEvent): string | null {
  const totals = (event.ticket_types ?? [])
    .filter(isBuyable)
    .map((t) => t.price + (t.booking_fee ?? 0));
  if (totals.length === 0) return null;

  const lowest = Math.min(...totals);
  if (lowest === 0) return "Free";
  const currency = event.currency.toUpperCase();
  const format = new Intl.NumberFormat("en-US", { style: "currency", currency });
  // Amounts arrive in the currency's smallest unit (cents for USD).
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return format.format(lowest / 10 ** digits);
}

function venueLabel(event: ApiEvent): string {
  if (event.online_event === "true") return "Online";
  const name = event.venue?.name?.trim();
  if (!name || /^tb[acd]$/i.test(name)) return "Location to be announced";
  return name;
}

export function toEvent(event: ApiEvent, nowUnix: number): LunaticEvent {
  const timeZone = event.timezone || "America/Denver";
  const start = new Date(event.start.unix * 1000);
  const end = new Date(event.end.unix * 1000);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone, ...options }).format(start);
  const time = (date: Date) =>
    new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" })
      .format(date)
      .replace(/\s/g, " ")
      .replace(":00", "");

  const sale = saleState(event, nowUnix);

  return {
    id: event.id,
    name: event.name,
    descriptionHtml: event.description,
    image: event.images?.header || event.images?.thumbnail || null,
    startIso: event.start.iso,
    endIso: event.end.iso,
    startUnix: event.start.unix,
    date: {
      weekday: part({ weekday: "long" }),
      month: part({ month: "short" }),
      day: part({ day: "numeric" }),
      year: part({ year: "numeric" }),
    },
    timeRange: `${time(start)} to ${time(end)}`,
    venue: venueLabel(event),
    sale,
    saleLabel: (event.unavailable === "true" && event.unavailable_status) || saleLabels[sale],
    priceFrom: sale === "on_sale" ? lowestPrice(event) : null,
    checkoutUrl: event.checkout_url,
  };
}
