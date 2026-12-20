import type { Tables } from "@/types/database";

/**
 * Built-in content for "starter mode" (no Supabase connected yet).
 * It mirrors supabase/seed.sql exactly: the same 4 SAMPLE projects (labelled "Sample project"
 * on the site) and the same PLACEHOLDER prices. No testimonials, on purpose.
 * Once Supabase is connected, the database is used instead and this file is ignored.
 * The "starter content matches seed.sql" e2e test keeps the two in sync.
 */

const AT = "2026-12-20T00:00:00.000Z";

type Pricing = Tables<"pricing_features">;
type Project = Tables<"projects">;

const price = (n: number, name: string, description: string, price_min: number, price_max: number): Pricing => ({
  id: `00000000-0000-4000-8000-00000000010${n}`,
  name,
  description,
  price_min,
  price_max,
  sort_order: n * 10,
  is_published: true,
  is_placeholder: true,
  created_at: AT,
  updated_at: AT,
});

export const STARTER_PRICING: Pricing[] = [
  price(1, "Landing page", "One focused page with your story, offer and a clear call to action.", 500, 1500),
  price(2, "Each extra page", "About, services, menu, team. Priced per page.", 100, 300),
  price(3, "Contact or booking form", "A form that emails you and stores every request.", 100, 400),
  price(4, "Admin panel to edit content", "Change text, photos and prices yourself, no code needed.", 600, 2000),
  price(5, "Online store", "Products, cart and checkout with a payment provider.", 1500, 5000),
  price(6, "Custom animations", "Subtle motion that makes the site feel premium.", 200, 800),
  price(7, "SEO setup", "Titles, descriptions, sitemap and structured data so search engines understand you.", 150, 500),
  price(8, "Domain and hosting setup", "We connect your domain and get the site live.", 50, 150),
];

const project = (
  n: number,
  p: Pick<Project, "slug" | "title" | "category" | "client_type" | "summary" | "problem" | "solution" | "features" | "stack">,
): Project => ({
  id: `00000000-0000-4000-8000-00000000020${n}`,
  ...p,
  results: null,
  live_url: null,
  cover_image: `/mockups/${p.slug}-cover.webp`,
  gallery: [`/mockups/${p.slug}-1.webp`, `/mockups/${p.slug}-2.webp`],
  is_sample: true,
  is_published: true,
  sort_order: n * 10,
  created_at: AT,
  updated_at: AT,
});

export const STARTER_PROJECTS: Project[] = [
  project(1, {
    slug: "harbor-street-cafe",
    title: "Harbor Street Café",
    category: "business",
    client_type: "Neighborhood café",
    summary: "A warm, fast menu-first site for a small café that mostly gets found on phones.",
    problem:
      "The café's only web presence was a social profile. Customers couldn't find opening hours or the current menu, and the owner had no way to update either without help.",
    solution:
      "A mobile-first site that opens on today's hours and menu, with a simple admin page so staff can change specials in under a minute.",
    features: ["Menu with daily specials", "Opening hours with holiday overrides", "Map and directions", "Staff-editable content"],
    stack: ["Next.js", "Tailwind CSS", "Supabase"],
  }),
  project(2, {
    slug: "fieldnote-photography",
    title: "Fieldnote Photography",
    category: "portfolio",
    client_type: "Freelance photographer",
    summary: "A dark, image-first portfolio that lets the photos do the talking and turns visitors into bookings.",
    problem: "Large photo files made the old site slow, and booking inquiries arrived as scattered direct messages with missing details.",
    solution:
      "Optimised responsive images, a full-screen gallery with keyboard support, and a booking form that asks the right questions up front.",
    features: ["Full-screen gallery", "Optimised responsive images", "Booking request form", "Client proofing page"],
    stack: ["Next.js", "Tailwind CSS", "Resend"],
  }),
  project(3, {
    slug: "club-event-hub",
    title: "Club Event Hub",
    category: "web-app",
    client_type: "Student robotics club",
    summary: "A small web app where a student club posts events, tracks sign-ups and shares results.",
    problem: "Events lived in a group chat. Members missed sign-up deadlines and organisers rebuilt the same spreadsheet every term.",
    solution: "A sign-in protected app with an event calendar, one-click sign-ups, capacity limits and an organiser dashboard.",
    features: ["Event calendar", "One-click sign-ups with capacity limits", "Organiser dashboard", "Email reminders"],
    stack: ["Next.js", "TypeScript", "Supabase Auth", "Postgres"],
  }),
  project(4, {
    slug: "orbit-lamp-launch",
    title: "Orbit Lamp Launch",
    category: "landing-page",
    client_type: "Hardware product launch",
    summary: "A single, scroll-driven launch page for a desk lamp, built to collect early-access sign-ups.",
    problem: "The product needed one page that explained it in seconds and captured emails before launch day.",
    solution: "A bold landing page with a scroll-linked product story, a spec sheet and a waitlist form.",
    features: ["Scroll-linked product story", "Spec sheet", "Waitlist sign-up", "Open Graph share image"],
    stack: ["Next.js", "Tailwind CSS"],
  }),
];
