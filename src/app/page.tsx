import Image from "next/image";
import Link from "next/link";
import { EventTicket } from "@/components/event-ticket";
import { roleInfo, roles } from "@/lib/contributors";
import { getEvents } from "@/lib/ticket-tailor";

const gatherings = [
  {
    name: "The Storyteller’s Canvas",
    text: "A monthly open mic for stories, poems, music and visual art, with a new theme each time. Share a first draft or a finished piece, or just listen.",
    image: "/images/storyteller.jpg",
    alt: "A storyteller in a blue hat reading from a phone into a microphone",
  },
  {
    name: "Immersive Parties",
    text: "Each party is a world built for a single night, with performers, music and sets you can wander through. Dress for it.",
    image: "/images/garden.jpg",
    alt: "Costumed guests among glowing props and bubbles at a night garden party",
  },
  {
    name: "Pop-ups",
    text: "A backyard concert under the stars, a séance with a touring magician. Small, strange, and gone by morning.",
    image: "/images/juggler.jpg",
    alt: "A juggler standing in the shallows of the Great Salt Lake at dusk",
  },
];

const quotes = [
  { text: "It was my first one but I’ve been saying it’s the best party I’ve ever been to.", by: "Abby Smith" },
  {
    text: "I love that it's an immersive journey to a new world. You'll find yourself interacting with cool art, immersing yourself into a new experience, all while vibing to great music.",
    by: "Nick Marucci",
  },
  { text: "Magical and vibrant.", by: "Sadie" },
];

export default async function HomePage() {
  const result = await getEvents();
  const [next, ...later] = result.ok ? result.events : [];

  return (
    <>
      <section className="hero">
        <Image
          src="/images/hero-band.jpg"
          alt="A band playing to a seated crowd beside a large crescent moon"
          fill
          preload
          sizes="100vw"
        />
        <div className="wrap hero-copy">
          <p className="hero-name">SLC Lunatics</p>
          <h1>Where art meets imagination under the moon</h1>
          <p>
            We&rsquo;re a Salt Lake City collective that throws immersive parties, open mics and
            pop-up performances. Come to watch, or come to take part.
          </p>
          {!next && (
            <Link href="/events" className="button">
              See events and tickets
            </Link>
          )}
        </div>
      </section>

      {next && (
        <section className="wrap next-events" aria-labelledby="events-title">
          <h2 id="events-title">Upcoming Events</h2>
          <EventTicket event={next} label="Next event" />
          {later.slice(0, 2).map((event) => (
            <EventTicket key={event.id} event={event} />
          ))}
          {later.length > 2 && (
            <Link href="/events" className="text-link">
              See all {later.length + 1} events
            </Link>
          )}
        </section>
      )}

      <section className="wrap section">
        <h2>What we put on</h2>
        <ul className="gatherings">
          {gatherings.map((item) => (
            <li key={item.name}>
              <Image src={item.image} alt={item.alt} width={683} height={1024} sizes="(max-width: 700px) 100vw, 33vw" />
              <h3>{item.name}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section first-time">
        <div>
          <h2>First time?</h2>
          <p>
            You don&rsquo;t need a costume, a script or a talent. Plenty of guests show up, enjoy the
            room and watch. Others dress to the theme, take a seven-minute open mic slot, or end up
            playing along with the band.
          </p>
          <p>There is no wrong way to do it.</p>
        </div>
        <div className="video">
          <iframe
            src="https://www.youtube-nocookie.com/embed/l-RU1DuU_44"
            title="Video: inside an SLC Lunatics event"
            loading="lazy"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>

      <section className="wrap section" aria-labelledby="quotes-title">
        <h2 id="quotes-title">What the people are saying&hellip;</h2>
        <ul className="quotes">
          {quotes.map((quote) => (
            <li key={quote.by}>
              <blockquote>{quote.text}</blockquote>
              <p>{quote.by}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section section-last">
        <h2>Make it with us</h2>
        <ul className="role-list">
          {roles.map((role) => (
            <li key={role}>
              <Link href={`/contribute/${role}`}>{roleInfo[role].title}</Link>
              <p>{roleInfo[role].summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
