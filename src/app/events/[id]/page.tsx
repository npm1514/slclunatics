import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TicketWidget } from "@/components/ticket-widget";
import type { LunaticEvent } from "@/lib/events";
import { site } from "@/lib/site";
import { getEvents } from "@/lib/ticket-tailor";

async function findEvent(id: string) {
  const result = await getEvents();
  return result.ok ? result.events.find((event) => event.id === id) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const event = await findEvent((await params).id);
  if (!event) return { title: "Event" };
  const { weekday, month, day, year } = event.date;
  const description = `${weekday}, ${month} ${day}, ${year}, ${event.timeRange}. ${event.venue}.`;
  return {
    title: event.name,
    description,
    openGraph: { title: event.name, description, ...(event.image && { images: [event.image] }) },
  };
}

export default function EventPage({ params }: PageProps<"/events/[id]">) {
  return (
    <div className="wrap page">
      <Link href="/events" className="text-link">
        All events
      </Link>
      <Suspense fallback={<p className="lede">Loading event…</p>}>
        {params.then(({ id }) => (
          <EventDetails id={id} />
        ))}
      </Suspense>
    </div>
  );
}

async function EventDetails({ id }: { id: string }) {
  const result = await getEvents();
  // Ticket Tailor is unreachable, so we can't tell which event this is. Offer them all.
  if (!result.ok) {
    return (
      <>
        <h1>Tickets</h1>
        <TicketWidget url={site.boxOffice} />
      </>
    );
  }

  const event = result.events.find((item) => item.id === id);
  if (!event) notFound();

  const { date } = event;
  // Sold-out events keep the widget because that is where the waitlist lives.
  const showCheckout = event.sale === "on_sale" || event.sale === "sold_out";

  return (
    <article className="event">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(event) }}
      />
      <header className="event-header">
        <div>
          <h1>{event.name}</h1>
          <dl className="event-facts">
            <div>
              <dt>Date</dt>
              <dd>
                <time dateTime={event.startIso}>
                  {date.weekday}, {date.month} {date.day}, {date.year}
                </time>
              </dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{event.timeRange}</dd>
            </div>
            <div>
              <dt>Place</dt>
              <dd>{event.venue}</dd>
            </div>
            {event.priceFrom && (
              <div>
                <dt>Tickets</dt>
                <dd>{event.priceFrom === "Free" ? "Free" : `From ${event.priceFrom}, fees included`}</dd>
              </div>
            )}
          </dl>
          {event.sale === "on_sale" ? (
            <a href="#tickets" className="button">
              Get tickets
            </a>
          ) : (
            <p className="sale-status">{event.saleLabel}</p>
          )}
        </div>
        {event.image && (
          // Ticket Tailor already serves these resized, from hosts that can change.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.image} alt="" className="event-image" />
        )}
      </header>

      <div className={showCheckout ? "event-columns" : undefined}>
        {showCheckout && (
          <section id="tickets" aria-labelledby="tickets-title">
            <h2 id="tickets-title">Tickets</h2>
            <TicketWidget url={event.checkoutUrl} />
          </section>
        )}
        {event.descriptionHtml && (
          <section aria-labelledby="about-title">
            <h2 id="about-title">About the night</h2>
            {/* Sanitized in lib/ticket-tailor.ts */}
            <div className="prose" dangerouslySetInnerHTML={{ __html: event.descriptionHtml }} />
          </section>
        )}
      </div>
    </article>
  );
}

function structuredData(event: LunaticEvent): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.name,
    startDate: event.startIso,
    endDate: event.endIso,
    ...(event.image && { image: [event.image] }),
    location: { "@type": "Place", name: event.venue, address: "Salt Lake City, UT" },
    organizer: { "@type": "Organization", name: site.name, url: site.url },
    url: `${site.url}/events/${event.id}`,
  }).replace(/</g, "\\u003c");
}
