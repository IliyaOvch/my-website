# Studio Name: website + admin

A portfolio and "request a website" site for a small web design studio, with a private admin panel.

- **Next.js 16** (App Router, TypeScript, Cache Components) and **Tailwind CSS 4**
- **Supabase**: database, admin sign-in and image storage (Row Level Security on every table)
- **Resend**: emails you when someone sends a request
- **Vercel**: hosting (with BotID spam protection)

Everything runs on free tiers.

| Page | What it is |
|---|---|
| `/` | Home page |
| `/work`, `/work/[slug]` | Portfolio with category filters, and case studies |
| `/pricing` | Price ranges per feature |
| `/start` | Multi-step "request a website" form |
| `/privacy` | Privacy note |
| `/admin` | Private admin panel (projects, pricing, inquiries, testimonials) |

> **Honest content by design.** The four starter projects are marked **Sample project** on the site, and all starter prices are flagged **TODO: set real price** in the admin until you save them. Testimonials only appear once you publish a real one.

### Starter mode (no Supabase yet)

The site runs, builds and deploys **before** you set up Supabase. When `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is missing:

| Part | What happens |
|---|---|
| Public pages | Show the built-in sample projects and placeholder prices from `src/lib/data/starter-content.ts` (the same content as `supabase/seed.sql`, still labelled "Sample project"). |
| `/start` form | If Resend is set up (`RESEND_API_KEY` + `INQUIRY_NOTIFY_EMAIL`), each request is **emailed** to you and the visitor only sees "sent" once the email is accepted. If Resend isn't set up either, the form is replaced by an "email us" button. |
| `/admin` | Shows "The admin panel isn't connected yet". Nobody can sign in. |
| Spam limits | Honeypot and BotID still apply; the 3-per-hour limit is kept in memory per server instance (the database version is stricter). |

Add the Supabase keys later (section 3A), redeploy, and the site switches to the database automatically. Edit `starter-content.ts` only if you also edit `seed.sql`: a test checks they match.

---

> **What to do next:** see [NEXT-STEPS.md](NEXT-STEPS.md), a checklist of the details and accounts only you can provide.

## 1. Run it locally

You need **Node.js 20+** and **Docker Desktop** (running).

```bash
npm install
```

```bash
npm run db:start
```

The first `db:start` downloads the Supabase containers (a few minutes). It applies the migrations in `supabase/migrations` and the starter data in `supabase/seed.sql`, then prints your local keys.

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Local value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `http://127.0.0.1:54321` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the **Publishable** key printed by `db:start` |
| `SUPABASE_SERVICE_ROLE_KEY` | the **Secret** key printed by `db:start` |
| `IP_HASH_SALT` | output of `openssl rand -hex 32` |
| `RESEND_API_KEY` etc. | optional locally: without them, requests are still saved, only the email is skipped |

Run `npx supabase status` to see the keys again.

```bash
npm run dev
```

Open http://localhost:3000.

### Create a local admin

Sign-ups are disabled, so create your admin account with:

```bash
npm run create-admin -- you@example.com "a-long-password"
```

Then sign in at http://localhost:3000/admin. The same command works against your live Supabase project if `.env.local` holds its keys.

### Checks

GitHub Actions (`.github/workflows/ci.yml`) runs all of these on every pull request and on pushes to `main`. The end-to-end job starts its own throwaway Supabase.

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm run build
```

```bash
npm run test:e2e
```

```bash
npm run check:rls
```

- `test:e2e` runs the Playwright tests (form, filters, admin access, accessibility, SEO). It needs the local database running and `npm run build` first. It starts its own server on port 3100.
- `check:rls` signs in as an anonymous visitor, a non-admin and an admin and confirms each can only do what they should.
- `check:launch` lists what's left before going live: placeholder name, email and prices, sample projects, missing settings. It changes nothing and isn't part of CI. Run it before you share the site:

```bash
npm run check:launch
```

---

## 2. Everyday changes

### Add a project
1. Go to `/admin` → **Projects** → **New project**.
2. Fill in the title (the URL slug is made for you), category, summary, and the case study fields.
3. Upload a cover image and up to 6 gallery images (JPG, PNG, WebP or AVIF, max 5 MB each). 1600×1000 works best.
4. Tick **Published**. Leave **Sample project** unticked for real client work.
5. **Save**. It appears on `/work` straight away. Use the arrows on the project list to change the order.

When you have real work, unpublish or delete the four sample projects.

### Change prices
`/admin` → **Pricing**. Edit a row and press **Save**. Saving clears its "TODO: set real price" flag. Untick **Public** to hide a feature from the site and the request form. Add new features at the bottom.

### Answer a request
`/admin` → **Inquiries**. Each request has a **Reply by email** button, and a status (New → Contacted → Quoted → Won/Lost). You also get an email for each new request if Resend is set up. **Export CSV** (top right) downloads the list, or just the current status filter, for a spreadsheet or CRM.

### Add a testimonial
Only add real quotes from real clients, with their permission. `/admin` → **Testimonials** → **New testimonial**, then tick **Published**. The home page section appears automatically once at least one is published.

### Rename the business
1. Edit `src/config/site.ts`: `name`, `tagline`, `description`, `email`, social links and `replyWithin`. Every page, the footer, the metadata, the OG image and the structured data read from here.
2. Update `INQUIRY_FROM_EMAIL` in `.env.local` and in Vercel.
3. Optional: the hero headline is in `src/components/home/Hero.tsx`; the logo mark is `src/components/layout/Logo.tsx` and `src/app/icon.svg`.

### Change colours
All colours are CSS variables at the top of `src/app/globals.css`. The single gold accent is `--accent` (and `--accent-text`, a darker shade used for text in light mode).

---

## 3. Deploy (Supabase + Resend + Vercel)

Do these in order. Keep a text file open to paste the values into.

> **Want to go live first and add Supabase later?** Skip step A: do B (optional) and C, leaving the three Supabase variables out. The site runs in starter mode (see above). When you're ready, do step A, add the three Supabase variables in Vercel and redeploy.

### A. Supabase project
1. Go to https://supabase.com → **Sign in** → **New project**. Pick a name, a strong database password and the region nearest your visitors. Wait for it to finish.
2. **Create the tables:** left menu → **SQL Editor** → **New query**. Paste the whole contents of `supabase/migrations/20261220000001_schema.sql` → **Run**. Repeat, in order, with `…02_rls.sql` and `…03_storage.sql`.
3. **Add the starter data:** new query, paste `supabase/seed.sql` → **Run**.
4. **Turn off public sign-ups:** **Authentication** → **Sign In / Providers** → turn **off** "Allow new users to sign up" → **Save**.
5. **Create your admin user:** **Authentication** → **Users** → **Add user** → **Create new user**. Enter your email and a long password, tick **Auto Confirm User** → **Create user**.
6. **Make that user an admin:** **SQL Editor** → new query:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
7. **Copy the keys:** **Project Settings** → **API Keys**. Copy the **Publishable key** and the **Secret key**. Then **Project Settings** → **Data API**: copy the **Project URL**.
8. After the Vercel deploy (step C), come back to **Authentication** → **URL Configuration** and set **Site URL** to your live URL.

### B. Resend
1. Go to https://resend.com → sign up with the email where you want to receive requests.
2. **API Keys** → **Create API Key** → name it, permission **Sending access** → **Add**. Copy the key (it is shown once).
3. Until you verify a domain, Resend's test sender `onboarding@resend.dev` can **only send to the email you signed up with**, so use that email for `INQUIRY_NOTIFY_EMAIL`.
4. Later, when you own a domain: **Domains** → **Add Domain**, add the DNS records it shows, then change `INQUIRY_FROM_EMAIL` to something like `Studio Name <hello@yourdomain.com>`.

### C. Vercel
1. Push this repository to GitHub.
2. Go to https://vercel.com → **Add New…** → **Project** → import the repository. The framework is detected as Next.js; leave the build settings alone.
3. Open **Environment Variables** and add each one below (for Production, and Preview if you use it):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | your live URL, e.g. `https://studio-name.vercel.app` (no trailing slash) |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase Secret key |
   | `RESEND_API_KEY` | Resend API key |
   | `INQUIRY_NOTIFY_EMAIL` | your inbox (see B.3) |
   | `INQUIRY_FROM_EMAIL` | `Studio Name <onboarding@resend.dev>` |
   | `IP_HASH_SALT` | output of `openssl rand -hex 32` |

4. **Deploy**. When it's live, update `NEXT_PUBLIC_SITE_URL` if the URL differs and redeploy (**Deployments** → **⋯** → **Redeploy**), then do step A.8.
5. **Spam protection:** BotID turns on automatically on Vercel. If you want the stronger check, open the project → **Firewall** and enable **BotID Deep Analysis** where it's offered (this may depend on your plan).
6. Test it: send a request from `/start` on the live site, check your inbox, and sign in at `/admin`.

### Security notes
- `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` are only used on the server. Never give them a `NEXT_PUBLIC_` prefix.
- `.env.local` is git-ignored. Never commit it.
- Admin access is checked three times: in `src/proxy.ts`, on every admin page and action, and by Row Level Security in the database.
- Visitor IPs are never stored, only a salted hash used to rate-limit the form (3 per hour).
