import type { Metadata } from "next";
import { EventTicket } from "@/components/event-ticket";
import { TicketWidget } from "@/components/ticket-widget";
import { site } from "@/lib/site";
import { getEvents } from "@/lib/ticket-tailor";

export const metadata: Metadata = {
  title: "Events and tickets",
  description: "Upcoming SLC Lunatics events in Salt Lake City, with tickets.",
};

export default async function EventsPage() {
  const result = await getEvents();

  return (
    <div className="wrap page">
      <h1>Events</h1>
      {result.ok && result.sample && (
        <p className="lede">
          These are sample events. Add TICKET_TAILOR_API_KEY to .env.local to see your real ones.
        </p>
      )}
      {!result.ok ? (
        <TicketWidget url={site.boxOffice} />
      ) : result.events.length === 0 ? (
        <p className="lede">
          Nothing is on the calendar right now. <a href="#newsletter">Join the email list</a> and
          you&rsquo;ll hear about the next one first.
        </p>
      ) : (
        <div className="ticket-list">
          {result.events.map((event) => (
            <EventTicket key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
