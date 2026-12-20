/**
 * The ONE place for the business identity.
 * Rename the whole site by changing `name` below.
 */
export const site = {
  name: "Studio Name",
  tagline: "Custom websites for small businesses, creators and student projects.",
  description:
    "We design and hand-code fast, accessible websites for small businesses, creators and student projects. Every project is custom-quoted.",
  /** Public contact address shown on the site. */
  email: "hello@example.com",
  /** Production URL, used for canonical links, the sitemap and Open Graph. Override with NEXT_PUBLIC_SITE_URL. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Leave a link empty ("") to hide it. */
  social: {
    instagram: "",
    linkedin: "",
    github: "",
  },
  /** How quickly you promise to reply to new requests. */
  replyWithin: "48 hours",
} as const;

export type SiteConfig = typeof site;
