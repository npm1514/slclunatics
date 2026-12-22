import type { MetadataRoute } from "next";
import { roles } from "@/lib/contributors";
import { site } from "@/lib/site";
import { getEvents } from "@/lib/ticket-tailor";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const result = await getEvents();
  const paths = [
    "",
    "/events",
    ...(result.ok ? result.events.map((event) => `/events/${event.id}`) : []),
    "/contribute",
    ...roles.map((role) => `/contribute/${role}`),
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
