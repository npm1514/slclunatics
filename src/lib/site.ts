export const site = {
  name: "SLC Lunatics",
  description:
    "Immersive parties, open mics and pop-up performances in Salt Lake City, made by the artists and guests who show up.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  facebook: "https://www.facebook.com/slclunatics",
  instagram: "https://www.instagram.com/slclunatics/",
  boxOffice: "https://www.tickettailor.com/all-tickets/slclunatics/",
};
