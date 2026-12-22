import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { roleInfo, roles } from "@/lib/contributors";

export const metadata: Metadata = {
  title: "Contribute",
  description: "Join SLC Lunatics as an artist, vendor or volunteer.",
};

export default function ContributePage() {
  return (
    <div className="wrap page">
      <h1>Contribute</h1>
      <p className="lede">Every event is built by the people who turn up to make it. Pick where you fit.</p>
      <ul className="role-cards">
        {roles.map((role) => {
          const info = roleInfo[role];
          return (
            <li key={role}>
              <Image src={info.image} alt="" width={800} height={600} sizes="(max-width: 700px) 100vw, 33vw" />
              <h2>
                <Link href={`/contribute/${role}`}>{info.title}</Link>
              </h2>
              <p>{info.summary}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
