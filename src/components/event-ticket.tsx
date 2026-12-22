import Link from "next/link";
import type { LunaticEvent } from "@/lib/events";

/** An event drawn as a paper ticket: date stub, details, then price. */
export function EventTicket({ event, label }: { event: LunaticEvent; label?: string }) {
  const { date } = event;
  return (
    <article className="ticket">
      <p className="ticket-date">
        <time dateTime={event.startIso}>
          <span className="ticket-month">{date.month}</span>
          <span className="ticket-day">{date.day}</span>
          <span className="ticket-year">{date.year}</span>
        </time>
      </p>
      <div className="ticket-body">
        {label && <p className="ticket-label">{label}</p>}
        <h3>
          <Link href={`/events/${event.id}`}>{event.name}</Link>
        </h3>
        <p>
          {date.weekday}, {event.timeRange}
          <br />
          {event.venue}
        </p>
      </div>
      <div className="ticket-action">
        {event.priceFrom && (
          <p className="ticket-price">
            {event.priceFrom === "Free" ? "Free" : `From ${event.priceFrom}`}
          </p>
        )}
        {/* The whole ticket is already a link, so this is a visual cue only. */}
        <span className={event.sale === "on_sale" ? "button" : "sale-status"} aria-hidden={event.sale === "on_sale"}>
          {event.saleLabel}
        </span>
      </div>
    </article>
  );
}
