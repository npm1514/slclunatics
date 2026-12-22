import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Gone by morning</h1>
      <p className="lede">This page doesn&rsquo;t exist, or the event has already happened.</p>
      <Link href="/events" className="button">
        See upcoming events
      </Link>
    </div>
  );
}
