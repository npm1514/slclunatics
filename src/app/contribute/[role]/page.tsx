import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContributorForm } from "@/components/contributor-form";
import { isRole, roleInfo, roles } from "@/lib/contributors";

// The whole page depends on the role, so there is no shared part to prefetch. Each
// role page is prerendered at build time, so loading it is still quick.
export const instant = false;

export function generateStaticParams() {
  return roles.map((role) => ({ role }));
}

export async function generateMetadata({ params }: PageProps<"/contribute/[role]">): Promise<Metadata> {
  const { role } = await params;
  if (!isRole(role)) return {};
  return { title: `${roleInfo[role].title.replace(/s$/, "")} signup`, description: roleInfo[role].summary };
}

export default async function RolePage({ params }: PageProps<"/contribute/[role]">) {
  const { role } = await params;
  if (!isRole(role)) notFound();
  const info = roleInfo[role];

  return (
    <div className="wrap page role-page">
      <div>
        <Link href="/contribute" className="text-link">
          All ways to contribute
        </Link>
        <h1>{info.title}</h1>
        <p className="lede">{info.intro}</p>
        <ContributorForm key={role} role={role} />
      </div>
      <Image src={info.image} alt={info.imageAlt} width={800} height={1200} preload sizes="(max-width: 900px) 100vw, 40vw" />
    </div>
  );
}
