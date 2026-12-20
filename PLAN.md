# PLAN: Studio website (portfolio + "Request a website")

Status: **Phase 1, waiting for your OK.** Nothing gets built until you approve this plan.

---

## 0. Skills

| Skill | Status | What I'll do instead |
|---|---|---|
| `dark-precision-web-style` | ✅ Loaded. It's the flagship and wins every conflict | — |
| `frontend-design` | ❌ Not installed | Apply intentional layout and hierarchy within the dark-precision rules |
| `nextjs-pages` | ❌ Not installed | App Router, server components, `next/image`, `next/font`, Metadata API from the Next.js docs |
| `supabase` | ❌ Not installed | Official `@supabase/ssr` patterns (server, browser and proxy clients) |
| `supabase-postgres-best-practices` | ❌ Not installed | RLS on every table, a `security definer` `is_admin()` helper, indexes on every filter and sort column |
| `resend` | ❌ Not installed | Official `resend` SDK, called server-side only |
| `vercel-react-best-practices` | ❌ Not installed | Server components by default and small client "islands" for motion and the form |
| `botid` | ❌ Not installed | Official `botid` package (it only checks for real on Vercel; locally it lets everything through) |
| `accessibility-review` | ❌ Not installed | Manual WCAG AA audit plus axe-core in the Playwright tests |
| `ux-copy` | ❌ Not installed | The skill's copy rules: short, verb-first and honest |
| `seo-geo-consultant` | ❌ Not installed | Metadata API, sitemap, robots, JSON-LD, canonical URLs, plain factual page text |
| Playwright | ✅ Chromium and Playwright are already installed here | Used for E2E tests and screenshots |
| `nextjs-review` | ❌ Not installed | I'll do my own review pass in Phase 9 |

---

## 1. Stack and versions (latest stable today)

- **Next.js 16** (App Router, TypeScript, `src/`, Turbopack)
- **Tailwind CSS 4**: tokens live in CSS (`@theme`), so there's no `tailwind.config.js`
- **@supabase/supabase-js 2** and **@supabase/ssr**
- **resend 6**, **zod 4**, **botid**
- **ESLint 9+** (flat config) and **Playwright** for tests, plus `@axe-core/playwright` for accessibility checks
- Nothing else with its own look: no shadcn, MUI or icon fonts. Icons are a small set of inline SVGs I write myself.

**Next.js 16 note:** `middleware.ts` is now called **`proxy.ts`**. Your prompt says "middleware". It's the same thing under the new name.

---

## 2. File tree

```
my-website/
├─ .env.example                  # every variable, with comments
├─ .gitignore                    # includes .env*.local
├─ PLAN.md, README.md
├─ next.config.ts                # images: Supabase Storage host; withBotId()
├─ eslint.config.mjs, tsconfig.json, postcss.config.mjs
├─ playwright.config.ts
├─ public/
│  └─ mockups/                   # generated sample-project mockups (SVG → WebP)
├─ scripts/
│  ├─ generate-mockups.ts        # builds the 4 sample projects' browser-frame mockups
│  └─ check-rls.ts               # proves the anon key can't read inquiries/admins
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/
│  │  ├─ 0001_schema.sql         # tables, constraints, indexes, updated_at trigger
│  │  ├─ 0002_rls.sql            # is_admin() + policies on every table
│  │  └─ 0003_storage.sql        # project-images bucket + policies
│  └─ seed.sql                   # 4 sample projects, placeholder prices, 0 testimonials
├─ tests/e2e/
│  ├─ start-form.spec.ts         # happy path, per-step validation, back keeps data, honeypot
│  ├─ work-filters.spec.ts       # filters change results + URL
│  ├─ admin-access.spec.ts       # signed out → login; non-admin blocked
│  └─ a11y.spec.ts               # axe on every public page
└─ src/
   ├─ config/site.ts             # ← THE one place for name, tagline, email, socials, URL
   ├─ proxy.ts                   # refreshes Supabase session; guards /admin
   ├─ app/
   │  ├─ layout.tsx              # next/font Instrument Sans, theme script, header/footer
   │  ├─ globals.css             # dark-precision tokens → CSS vars + @theme
   │  ├─ page.tsx                # Home
   │  ├─ work/page.tsx           # grid + ?category= filter
   │  ├─ work/[slug]/page.tsx    # case study (generateStaticParams + revalidate)
   │  ├─ pricing/page.tsx
   │  ├─ start/page.tsx          # form shell (server) → <StartForm/> (client)
   │  ├─ start/actions.ts        # Server Action: zod → honeypot → BotID → rate limit → insert → email
   │  ├─ privacy/page.tsx
   │  ├─ not-found.tsx
   │  ├─ sitemap.ts, robots.ts, opengraph-image.tsx
   │  └─ admin/
   │     ├─ login/page.tsx + actions.ts
   │     ├─ layout.tsx           # server-side is_admin check (2nd layer after proxy.ts)
   │     ├─ page.tsx             # overview + "New" inquiries count
   │     ├─ projects/ (list, new, [id]) + actions.ts
   │     ├─ pricing/  (list/edit inline) + actions.ts
   │     ├─ inquiries/ (list, [id]) + actions.ts
   │     └─ testimonials/ (list, new, [id]) + actions.ts
   ├─ components/
   │  ├─ layout/   AnnouncementBar, Header, ThemeToggle, Footer, Logo
   │  ├─ ui/       Button (primary/ghost/gold), Pill, Card, BrowserFrame, Icon, Container, SectionHeading (two-tone)
   │  ├─ motion/   ScrollFade, Marquee, Spotlight, FloatingPill, DragCarousel, HeroCollage   ← client islands
   │  ├─ home/     Hero, ProvenBand, Showcase, HowWeBuild, SetsUsApart, Testimonials, RecentWork, PricingTeaser
   │  ├─ work/     ProjectCard, CategoryFilter, Gallery, PrevNext
   │  ├─ start/    StartForm, StepYou, StepProject, StepDetails, StepReview, ProgressBar, EstimatedRange
   │  └─ admin/    AdminNav, ProjectForm, ImageUpload, PricingTable, InquiryList, StatusSelect, TestimonialForm
   ├─ lib/
   │  ├─ supabase/ server.ts, client.ts, admin.ts (service role, `import "server-only"`), proxy.ts
   │  ├─ data/     projects.ts, pricing.ts, testimonials.ts   # cached public reads
   │  ├─ validation/inquiry.ts  # zod schema shared by client + server
   │  ├─ email/inquiry-email.ts # Resend HTML + text email
   │  ├─ rate-limit.ts          # counts recent inquiries per ip_hash
   │  └─ format.ts, slug.ts, categories.ts
   └─ types/database.ts         # generated by `supabase gen types`
```

---

## 3. Design system (dark-precision translated to Tailwind 4)

- `globals.css` declares the skill's `:root` and `html.light` variables **exactly as written**. Tailwind's `@theme inline` then maps them to utilities (`bg-bg`, `bg-card`, `text-muted`, `text-accent`, `border-line`, `rounded-card` and so on).
- **Font:** `next/font/google` loads Instrument Sans (400/500/600/700) as the `--font-sans` variable. There's no CSS `@import`.
- **Theme:** dark is the default. A tiny inline `<script>` in `<head>` adds `html.light` from localStorage before the first paint, so the page never flashes. The toggle crossfades the logo variants over 300ms.
- **Gold appears in exactly 5 kinds of places:** the payoff half of two-tone headlines, one gold CTA per section, star ratings, the logo mark, and the "Sample project" / estimate highlight. (The "Sample" pill is muted gray, not gold, to keep it quiet.)
- **Motion islands** are small client components. Everything else is server-rendered.
  - Hero entrance fade, 700ms
  - Scroll-linked fades (`[data-scroll-fade]`)
  - Marquee at 95s per loop with edge fade
  - Cursor spotlight on the marquee tiles
  - Hover zoom: 1.02 over 700ms on cards
  - Border brighten on hover
  - Floating "See our work ↓" pill that hides at Recent work
  - Draggable testimonials carousel
  - **Hero collage drift**: 3 rows of cover tiles drifting slowly in alternate directions, dimmed, under the skill's two vignette overlays
- **Reduced motion:** every animation sits inside `@media (prefers-reduced-motion: no-preference)`. The JS effects also check `matchMedia` and skip themselves.
- **Touch:** the spotlight is off on `(hover: none)`.
- **Keyboard:** visible focus rings everywhere (`outline: 2px solid var(--text)` with an offset). The carousel scrolls with arrow keys and has prev/next buttons.

### Home page sections (studio version)

1. Announcement bar: "Now booking new projects. **Start yours →**" (close is remembered)
2. Header: logo, Work, Pricing, Start a project, theme toggle, small gold "Start a project" button
3. Hero, with draft copy you can change:
   - Headline: "WEBSITES BUILT BY HAND. / **BUILT TO PERFORM.**"
   - Buttons: "See our work" (white) and "Start a project" (outline)
4. Proven band: marquee of project covers with the spotlight
5. Showcase split: the featured project, an icon list, and the gold "Start a project →" button
6. How we build (`--bg-alt` with the weave): Hand-coded, Fast by default, Mobile-first, You own it
7. What sets us apart: 4 cards. Draft titles:
   - Custom quotes, not packages
   - One person, start to finish
   - Plain-English updates
   - Built to hand over
8. Testimonials: **rendered only if at least 1 published row exists**. The component exists from day one.
9. Recent work: the newest 6 published projects, then "View all work"
10. Pricing teaser: 4 feature ranges pulled from the database, then a link to `/pricing`
11. Footer: tagline, Contact and Information columns, "Have a project in mind?" with a button to `/start`, and the copyright

---

## 4. Database schema (`supabase/migrations/`)

```sql
-- enums as check constraints (easier to change than Postgres enums)
projects (
  id uuid pk default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  category text not null check (category in ('business','portfolio','web-app','store','landing-page')),
  client_type text, summary text not null, problem text, solution text, results text,
  features text[] not null default '{}', stack text[] not null default '{}',
  live_url text, cover_image text, gallery text[] not null default '{}',
  is_sample bool not null default false, is_published bool not null default false,
  sort_order int not null default 0,
  created_at timestamptz default now(), updated_at timestamptz default now()   -- trigger keeps updated_at fresh
)
  index (is_published, sort_order), index (is_published, created_at desc), index (category)

pricing_features (
  id uuid pk, name text not null, description text,
  price_min int not null check (price_min >= 0),
  price_max int not null, check (price_max >= price_min),
  sort_order int default 0, is_published bool default true,
  is_placeholder bool not null default false     -- ← drives the "TODO: set real prices" flag
)

inquiries (
  id uuid pk, name text not null, email text not null,
  site_type text not null, features text[] default '{}', budget_range text not null, timeline text not null,
  reference_links text[] default '{}', details text not null check (char_length(details) between 20 and 2000),
  estimated_min int, estimated_max int,
  status text not null default 'new' check (status in ('new','contacted','quoted','won','lost')),
  ip_hash text not null, created_at timestamptz default now()
)
  index (status, created_at desc), index (ip_hash, created_at)

testimonials (id, quote, name, project_label, rating int check 1–5, is_published bool default false, created_at)

admins (user_id uuid pk references auth.users on delete cascade)
```

**The extra column I'm adding: `pricing_features.is_placeholder`.** The seed sets it to `true` on every row. While any published price is still a placeholder:
- `/admin` shows a yellow **"TODO: set real prices"** banner.
- Each placeholder row shows its own TODO tag.

Saving a row clears its flag.

### RLS

All tables have RLS enabled. There's one helper:

- `public.is_admin()`: `security definer`, `stable`, with `search_path = ''`. It returns whether a row exists in `admins` for the current user.

| Table | anon / signed-in non-admin | admin |
|---|---|---|
| projects | select where `is_published` | all |
| pricing_features | select where `is_published` | all |
| testimonials | select where `is_published` | all |
| inquiries | **nothing** | select, update, delete |
| admins | **nothing**, except a user may select **their own** row (needed for the admin check) | select |

Inquiry inserts go through the **service role key**, server-side only, so there's no public insert policy.

**Storage:** the `project-images` bucket has public read. Insert, update and delete are allowed only when `is_admin()` is true.

**Admin access is checked in three places:**
1. `proxy.ts` redirects to `/admin/login` if you're signed out or not an admin.
2. `admin/layout.tsx` re-checks on the server.
3. RLS enforces it in the database.

Public sign-ups get turned off in the Supabase dashboard (step-by-step instructions in Phase 3).

---

## 5. Portfolio and sample content

- **4 sample projects**, all with `is_sample = true`, published, and marked with a muted **"Sample project"** pill on cards and case studies. Proposed lineup:
  1. Local café (Business)
  2. Photographer (Portfolio)
  3. Student club event app (Web app)
  4. Product launch (Landing page)

  The names are clearly fictional, with no real brands.
- **Mockups:** `scripts/generate-mockups.ts` writes dark wireframe-style page layouts in browser frames, in the site palette, as SVG. I then render them to WebP with Playwright so `next/image` can optimize them. That's 1 cover plus 2 gallery images per project. No stock photos and no emoji.
- **`/work` filters:** real `<Link>`s to `?category=…` with `aria-current`, so they're keyboard and screen-reader friendly and shareable.

---

## 6. `/start` form and Server Action

- One zod schema (`lib/validation/inquiry.ts`), split into per-step sub-schemas.
  - The client checks each step before "Next".
  - The server re-checks everything.
- State lives in one `useReducer`, so Back never loses data. Focus moves to each step's heading, and errors are announced through `aria-live="polite"`.
- **Estimated range:** the sum of the selected features' min and max, labeled "Final price is a custom quote."
- **Server Action steps, in order:**
  1. Honeypot. If it's filled, fake a success and save nothing.
  2. `checkBotId()`
  3. zod validation
  4. Rate limit: max 3 inquiries per `ip_hash` in the last hour. The IP is hashed as SHA-256 with a secret salt (`IP_HASH_SALT`), so the database never stores raw IPs.
  5. Insert the inquiry using the service role key.
  6. The estimate is **recomputed on the server** from the database prices. The client's number is never trusted.
  7. Send the email through Resend with `replyTo` set to the client's address. If it fails, `console.error` and still return success, because the lead is already saved.
- **Resend sender:** it starts as `onboarding@resend.dev`, which only delivers to your own Resend account email. I'll tell you when you need your own domain (at deploy time, once you've picked the business name).

---

## 7. Admin panel

- Same tokens, simpler layout: a left nav plus content area, with no marquee and no heavy motion.
- **Projects:**
  - Table with up/down buttons and an editable order number (no drag needed, which keeps it keyboard-friendly)
  - Create and edit form with auto-slug from the title (editable), category, and toggles for published and sample
  - Cover and gallery upload to Storage; delete asks for confirmation
- **Pricing:** inline-editable rows, plus the TODO flag.
- **Inquiries:**
  - Newest first, with a status filter
  - Detail view with a status select and a `mailto:` reply button
  - The "New" count is shown in the admin header
- **Testimonials:** create, edit and publish. They're off by default.

---

## 8. Testing and checks (after every phase)

- `npm run lint` (with `--max-warnings 0`), `npx tsc --noEmit` and `npm run build` must all pass with zero errors and zero warnings.
- Playwright screenshots at 375, 768 and 1440 px in dark and light mode. I'll look at every one, and the run fails on any console error or hydration warning.
- **E2E tests:** the 4 spec files listed in the file tree above.
- **`scripts/check-rls.ts`** uses the anon key to try to read `inquiries` and `admins`. It must get 0 rows (or a permission error) and exits non-zero otherwise.
- **Lighthouse** (CLI using the preinstalled Chromium) on `/`, `/work` and `/start`. The target is at least 90 in all 4 categories.

**Where tests run:** this container has Docker, so I'll try running **Supabase locally** (`supabase start`) for tests. Your real project would never get test data. If local Supabase won't run here, see Question 3.

---

## 9. Phases

1. ✅ **PLAN.md** (this file). Waiting for your OK.
2. Scaffold: Next 16, Tailwind tokens, font, theme, layout, header and footer, `site.ts`, `.env.example`
3. Supabase: migrations, RLS, storage, seed, typed clients, and `check-rls`. **I'll stop here with click-by-click steps for creating your Supabase project.**
4. Home page with all motion effects
5. `/work` and case studies, plus the mockup generator
6. `/pricing` and `/start`: Server Action, zod, BotID, rate limit and Resend. **I'll stop here with Resend signup steps.**
7. Admin panel
8. SEO, accessibility and performance pass, with Lighthouse
9. Final review, `README.md`, and Vercel deploy steps

---

## 10. Questions before I start

1. **Budget options** for the form. I'm proposing: Under $1k, $1k–$3k, $3k–$6k, $6k–$10k, $10k+, Not sure yet. OK?
2. **Placeholder price ranges** (all flagged TODO). They'll be obviously round numbers, for example:
   - Landing page: $500–$1,500
   - Each extra page: $100–$300
   - Online store: $1,500–$5,000

   OK as placeholders?
3. **Test database:** if local Supabase can't run in this container, can tests use your real Supabase project? All test rows would be marked and deleted afterwards. The alternative is a second free Supabase project just for testing.
4. **Hero headline:** keep my draft "WEBSITES BUILT BY HAND. **BUILT TO PERFORM.**", or do you have wording you'd like?
5. **GitHub:** pushes to `IliyaOvch/my-website` are currently blocked (403). Until you reconnect GitHub, all work stays in this cloud session only. It would be lost if the session ends, so please reconnect before we get far.
