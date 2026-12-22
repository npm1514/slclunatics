import type { Metadata, Viewport } from "next";
import { Limelight, Poppins } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { SocialLinks } from "@/components/social-links";
import { site } from "@/lib/site";
import "./globals.css";

const display = Limelight({ variable: "--font-display", weight: "400", subsets: ["latin"] });
const body = Poppins({ variable: "--font-body", weight: ["400", "600"], subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Immersive events in Salt Lake City`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", images: ["/images/hero-band.jpg"] },
};

export const viewport: Viewport = { themeColor: "#0d1719", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header wrap">
          <Link href="/" className="logo">
            <Image src="/images/logo.png" alt="SLC Lunatics home" width={72} height={72} />
          </Link>
          <nav aria-label="Main">
            <Link href="/events">Events</Link>
            <Link href="/contribute">Contribute</Link>
            <a href="#newsletter">Email List</a>
          </nav>
        </header>

        <main id="main">{children}</main>

        <section id="newsletter" className="newsletter" aria-labelledby="newsletter-title">
          <div className="wrap newsletter-inner">
            <div>
              <h2 id="newsletter-title">Whispers from the moon</h2>
              <p>New events and early invitations by email. No spam.</p>
            </div>
            <NewsletterForm />
          </div>
        </section>

        <footer className="site-footer wrap">
          <p>SLC Lunatics, Salt Lake City, Utah</p>
          <SocialLinks />
        </footer>
      </body>
    </html>
  );
}
