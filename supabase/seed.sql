-- ─────────────────────────────────────────────────────────────────────────
-- Seed data: 4 SAMPLE projects, PLACEHOLDER prices, and NO testimonials.
--   • Every project here has is_sample = true and is labelled "Sample project".
--   • Every price here has is_placeholder = true, which shows a
--     "TODO: set real prices" flag in /admin until you edit it.
-- Runs automatically with `supabase db reset` locally. For your hosted
-- project, paste it into the Supabase SQL editor once (see README).
-- ─────────────────────────────────────────────────────────────────────────

insert into public.pricing_features (name, description, price_min, price_max, sort_order, is_published, is_placeholder) values
  ('Landing page',                 'One focused page with your story, offer and a clear call to action.', 500,  1500, 10, true, true),
  ('Each extra page',              'About, services, menu, team. Priced per page.',                      100,   300, 20, true, true),
  ('Contact or booking form',      'A form that emails you and stores every request.',                    100,   400, 30, true, true),
  ('Admin panel to edit content',  'Change text, photos and prices yourself, no code needed.',            600,  2000, 40, true, true),
  ('Online store',                 'Products, cart and checkout with a payment provider.',               1500,  5000, 50, true, true),
  ('Custom animations',            'Subtle motion that makes the site feel premium.',                     200,   800, 60, true, true),
  ('SEO setup',                    'Titles, descriptions, sitemap and structured data so search engines understand you.', 150, 500, 70, true, true),
  ('Domain and hosting setup',     'We connect your domain and get the site live.',                        50,   150, 80, true, true);

insert into public.projects
  (slug, title, category, client_type, summary, problem, solution, results, features, stack, live_url, cover_image, gallery, is_sample, is_published, sort_order)
values
  (
    'harbor-street-cafe',
    'Harbor Street Café',
    'business',
    'Neighborhood café',
    'A warm, fast menu-first site for a small café that mostly gets found on phones.',
    'The café''s only web presence was a social profile. Customers couldn''t find opening hours or the current menu, and the owner had no way to update either without help.',
    'A mobile-first site that opens on today''s hours and menu, with a simple admin page so staff can change specials in under a minute.',
    null,
    array['Menu with daily specials', 'Opening hours with holiday overrides', 'Map and directions', 'Staff-editable content'],
    array['Next.js', 'Tailwind CSS', 'Supabase'],
    null,
    '/mockups/harbor-street-cafe-cover.webp',
    array['/mockups/harbor-street-cafe-1.webp', '/mockups/harbor-street-cafe-2.webp'],
    true, true, 10
  ),
  (
    'fieldnote-photography',
    'Fieldnote Photography',
    'portfolio',
    'Freelance photographer',
    'A dark, image-first portfolio that lets the photos do the talking and turns visitors into bookings.',
    'Large photo files made the old site slow, and booking inquiries arrived as scattered direct messages with missing details.',
    'Optimised responsive images, a full-screen gallery with keyboard support, and a booking form that asks the right questions up front.',
    null,
    array['Full-screen gallery', 'Optimised responsive images', 'Booking request form', 'Client proofing page'],
    array['Next.js', 'Tailwind CSS', 'Resend'],
    null,
    '/mockups/fieldnote-photography-cover.webp',
    array['/mockups/fieldnote-photography-1.webp', '/mockups/fieldnote-photography-2.webp'],
    true, true, 20
  ),
  (
    'club-event-hub',
    'Club Event Hub',
    'web-app',
    'Student robotics club',
    'A small web app where a student club posts events, tracks sign-ups and shares results.',
    'Events lived in a group chat. Members missed sign-up deadlines and organisers rebuilt the same spreadsheet every term.',
    'A sign-in protected app with an event calendar, one-click sign-ups, capacity limits and an organiser dashboard.',
    null,
    array['Event calendar', 'One-click sign-ups with capacity limits', 'Organiser dashboard', 'Email reminders'],
    array['Next.js', 'TypeScript', 'Supabase Auth', 'Postgres'],
    null,
    '/mockups/club-event-hub-cover.webp',
    array['/mockups/club-event-hub-1.webp', '/mockups/club-event-hub-2.webp'],
    true, true, 30
  ),
  (
    'orbit-lamp-launch',
    'Orbit Lamp Launch',
    'landing-page',
    'Hardware product launch',
    'A single, scroll-driven launch page for a desk lamp, built to collect early-access sign-ups.',
    'The product needed one page that explained it in seconds and captured emails before launch day.',
    'A bold landing page with a scroll-linked product story, a spec sheet and a waitlist form.',
    null,
    array['Scroll-linked product story', 'Spec sheet', 'Waitlist sign-up', 'Open Graph share image'],
    array['Next.js', 'Tailwind CSS'],
    null,
    '/mockups/orbit-lamp-launch-cover.webp',
    array['/mockups/orbit-lamp-launch-1.webp', '/mockups/orbit-lamp-launch-2.webp'],
    true, true, 40
  );

-- No testimonials on purpose. Add real ones in /admin when you have them.
